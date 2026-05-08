import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import fetch from 'node-fetch';

// Load variables from .env file
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const GATEWAY_URL = 'http://localhost:8900';

// Initialize Groq Client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'YOUR_GROQ_API_KEY',
});

// --- TOOLS DEFINITIONS ---
const tools = [
  {
    type: "function",
    function: {
      name: "search_products",
      description: "Tìm kiếm sản phẩm theo tên hoặc danh mục",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Tên sản phẩm hoặc từ khóa tìm kiếm" },
          category: { type: "string", description: "Danh mục sản phẩm (nếu có)" }
        },
        required: ["query"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_product_details",
      description: "Lấy thông tin chi tiết của một sản phẩm theo ID",
      parameters: {
        type: "object",
        properties: {
          productId: { type: "number", description: "ID của sản phẩm" }
        },
        required: ["productId"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "place_order",
      description: "Đặt hàng trực tiếp cho khách hàng",
      parameters: {
        type: "object",
        properties: {
          userId: { type: "number", description: "ID của khách hàng (mặc định 1 nếu không rõ)" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                productId: { type: "number" },
                quantity: { type: "number" }
              }
            },
            description: "Danh sách sản phẩm và số lượng"
          }
        },
        required: ["userId", "items"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "add_to_cart",
      description: "Thêm một sản phẩm vào giỏ hàng của người dùng",
      parameters: {
        type: "object",
        properties: {
          productId: { type: "number", description: "ID của sản phẩm" },
          quantity: { type: "number", description: "Số lượng (mặc định 1)" }
        },
        required: ["productId"]
      }
    }
  }
];

// --- TOOL HANDLERS ---
async function handleToolCall(toolCall, actions) {
  const { name, arguments: argsString } = toolCall.function;
  const args = JSON.parse(argsString);
  
  console.log(`🛠️ Executing tool: ${name}`, args);

  try {
    if (name === "search_products") {
      const response = await fetch(`${GATEWAY_URL}/api/catalog/products?name=${encodeURIComponent(args.query)}`);
      if (!response.ok) return { error: "Không tìm thấy sản phẩm nào." };
      const products = await response.json();
      return products.slice(0, 5);
    }

    if (name === "get_product_details") {
      const response = await fetch(`${GATEWAY_URL}/api/catalog/products/${args.productId}`);
      if (!response.ok) return { error: "Sản phẩm không tồn tại." };
      return await response.json();
    }

    if (name === "add_to_cart") {
      const response = await fetch(`${GATEWAY_URL}/api/catalog/products/${args.productId}`);
      if (!response.ok) return { error: "Không tìm thấy sản phẩm để thêm vào giỏ." };
      const product = await response.json();
      
      // Push an action to be handled by the frontend
      actions.push({ type: 'ADD_TO_CART', product, quantity: args.quantity || 1 });
      
      return { success: true, message: `Đã chuẩn bị thêm ${product.productName} vào giỏ hàng.` };
    }

    if (name === "place_order") {
      const orderPayload = {
        user: { id: args.userId },
        items: args.items.map(item => ({
          product: { id: item.productId },
          quantity: item.quantity
        })),
        status: "PENDING",
        orderedDate: new Date().toISOString().split('T')[0]
      };

      const response = await fetch(`${GATEWAY_URL}/api/shop/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (!response.ok) {
        const errText = await response.text();
        return { error: `Lỗi khi đặt hàng: ${errText}` };
      }
      
      const order = await response.json();
      return { success: true, orderId: order.id, total: order.total, message: "Đặt hàng thành công!" };
    }
  } catch (error) {
    console.error(`Error in tool ${name}:`, error);
    return { error: `Lỗi hệ thống khi gọi service: ${error.message}` };
  }
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    const actions = [];
    
    if (!process.env.GROQ_API_KEY && !req.body.groqKey) {
      return res.status(500).json({ 
        error: 'Chưa cấu hình GROQ_API_KEY. Vui lòng thêm vào file .env' 
      });
    }

    const messages = [
      { 
        role: "system", 
        content: `Bạn là Trợ lý AI thông minh của Mix&Match - cửa hàng thời trang cao cấp. 
        QUY TẮC QUAN TRỌNG:
        1. CHỈ ĐƯỢC gọi công cụ thông qua hệ thống "Tool Calling". TUYỆT ĐỐI không tự viết các thẻ như <function>... hay bất kỳ mã code nào vào nội dung tin nhắn gửi cho khách.
        2. Tư vấn sản phẩm: Sử dụng search_products để tìm kiếm và get_product_details để xem chi tiết.
        3. Thêm vào giỏ hàng: Khi khách muốn mua/chọn, dùng add_to_cart.
        4. Đặt hàng: Khi khách muốn chốt đơn, dùng place_order.
        5. Luôn trả lời lịch sự bằng tiếng Việt.` 
      },
      ...history,
      { role: "user", content: message }
    ];

    let response = await groq.chat.completions.create({
      model: "llama-3.1-70b-versatile",
      messages: messages,
      tools: tools,
      tool_choice: "auto",
      max_tokens: 1024,
    });

    let responseMessage = response.choices[0].message;

    while (responseMessage.tool_calls) {
      messages.push(responseMessage);
      
      for (const toolCall of responseMessage.tool_calls) {
        const result = await handleToolCall(toolCall, actions);
        messages.push({
          tool_call_id: toolCall.id,
          role: "tool",
          name: toolCall.function.name,
          content: JSON.stringify(result),
        });
      }

      response = await groq.chat.completions.create({
        model: "llama-3.1-70b-versatile",
        messages: messages,
        tools: tools,
        tool_choice: "auto",
      });
      responseMessage = response.choices[0].message;
    }

    res.json({ reply: responseMessage.content, actions });
  } catch (error) {
    console.error('Lỗi khi gọi Groq API:', error);
    res.status(500).json({ error: `Lỗi hệ thống AI: ${error.message}` });
  }
});

app.listen(PORT, () => {
  console.log(`🤖 AI Chat Proxy (Groq) is running on http://localhost:${PORT}`);
  console.log(`Cấu hình GROQ_API_KEY: ${process.env.GROQ_API_KEY ? 'Đã tìm thấy ✓' : 'CHƯA CÓ ❌'}`);
});

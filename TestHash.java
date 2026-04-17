import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

public class TestHash {
    public static void main(String[] args) throws Exception {
        String hs = "QSBN847DIY9CFPS897XQ4TKCAE00PFTF";
        String hd = "vnp_Amount=1000000&vnp_Command=pay&vnp_CreateDate=20260415141422&vnp_CurrCode=VND&vnp_ExpireDate=20260415142922&vnp_IpAddr=127.0.0.1&vnp_Locale=vn&vnp_OrderInfo=Test+order&vnp_OrderType=other&vnp_ReturnUrl=http%3A%2F%2Flocalhost%3A5173%2Fvnpay-return&vnp_TmnCode=0ZLU7967&vnp_TxnRef=999&vnp_Version=2.1.0";
        Mac m = Mac.getInstance("HmacSHA512");
        m.init(new SecretKeySpec(hs.getBytes(), "HmacSHA512"));
        byte[] r = m.doFinal(hd.getBytes(StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        for (byte b : r) sb.append(String.format("%02x", b & 0xff));
        System.out.println("Hash: " + sb);
        System.out.println("Expected: 2fdb8a8bd15c8237910aba5736e58ae83dec961837a11e7283f3bbba43443322c278cb69db61f03865916aff9021d86d474701deb929b0e96ae2a591d3ac43a9");
        System.out.println("Match: " + sb.toString().equals("2fdb8a8bd15c8237910aba5736e58ae83dec961837a11e7283f3bbba43443322c278cb69db61f03865916aff9021d86d474701deb929b0e96ae2a591d3ac43a9"));
    }
}
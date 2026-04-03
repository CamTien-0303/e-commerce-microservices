package com.rainbowforest.orderservice.redis;

import org.springframework.stereotype.Repository;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class CartRedisRepositoryImpl implements CartRedisRepository {

    // Replacing Redis with in-memory map so it works without requiring a local Redis server
    private final Map<String, List<Object>> cartStore = new ConcurrentHashMap<>();

    @Override
    public void addItemToCart(String key, Object item) {
        cartStore.computeIfAbsent(key, k -> new ArrayList<>()).add(item);
    }

    @Override
    public Collection<Object> getCart(String key, Class type) {
        return cartStore.getOrDefault(key, new ArrayList<>());
    }

    @Override
    public void deleteItemFromCart(String key, Object item) {
        List<Object> cart = cartStore.get(key);
        if (cart != null) {
            cart.remove(item);
        }
    }

    @Override
    public void deleteCart(String key) {
        cartStore.remove(key);
    }
}

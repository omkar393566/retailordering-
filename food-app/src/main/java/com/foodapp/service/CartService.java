package com.foodapp.service;

import com.foodapp.model.Cart;
import com.foodapp.repository.CartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    public Cart addToCart(Long userId, Long productId, int quantity) {
        List<Cart> existingCarts = cartRepository.findByUserId(userId);
        Optional<Cart> existingItem = existingCarts.stream()
                .filter(c -> c.getProductId().equals(productId))
                .findFirst();

        if (existingItem.isPresent()) {
            Cart cart = existingItem.get();
            int newQuantity = cart.getQuantity() + quantity;
            if (newQuantity <= 0) {
                cartRepository.delete(cart);
                return null;
            }
            cart.setQuantity(newQuantity);
            return cartRepository.save(cart);
        }

        Cart cart = new Cart();
        cart.setUserId(userId);
        cart.setProductId(productId);
        cart.setQuantity(quantity);
        return cartRepository.save(cart);
    }

    public List<Cart> getCartByUser(Long userId) {
        return cartRepository.findByUserId(userId);
    }
}

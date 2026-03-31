package com.foodapp.service;

import com.foodapp.model.Cart;
import com.foodapp.model.Order;
import com.foodapp.model.OrderItem;
import com.foodapp.model.Product;
import com.foodapp.dto.OrderResponse;
import com.foodapp.dto.OrderItemResponse;
import com.foodapp.model.User;
import com.foodapp.repository.CartRepository;
import com.foodapp.repository.OrderItemRepository;
import com.foodapp.repository.OrderRepository;
import com.foodapp.repository.ProductRepository;
import com.foodapp.repository.UserRepository;
import com.foodapp.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired(required = false)
    private EmailService emailService;

    @Transactional
    public OrderResponse placeOrder(Long userId) {
        List<Cart> cartItems = cartRepository.findByUserId(userId);
        if (cartItems == null || cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        double totalPrice = 0;
        List<OrderItem> orderItems = new ArrayList<>();
        List<Product> productsToUpdate = new ArrayList<>();
        List<OrderItemResponse> itemResponses = new ArrayList<>();

        for (Cart cartItem : cartItems) {
            Product product = productRepository.findById(cartItem.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            if (product.getStock() < cartItem.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName());
            }

            double itemTotal = product.getPrice() * cartItem.getQuantity();
            totalPrice += itemTotal;

            product.setStock(product.getStock() - cartItem.getQuantity());
            productsToUpdate.add(product);

            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(product.getId());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(product.getPrice());
            orderItems.add(orderItem);
            
            itemResponses.add(new OrderItemResponse(product.getName(), cartItem.getQuantity(), product.getPrice()));
        }

        productRepository.saveAll(productsToUpdate);

        Order order = new Order();
        order.setUserId(userId);
        order.setTotalPrice(totalPrice);
        order.setStatus("PLACED");
        order = orderRepository.save(order);

        for (OrderItem item : orderItems) {
            item.setOrderId(order.getId());
        }
        orderItemRepository.saveAll(orderItems);

        cartRepository.deleteByUserId(userId);

        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setTotalPrice(order.getTotalPrice());
        response.setStatus(order.getStatus());
        response.setCreatedAt(order.getCreatedAt());
        response.setItems(itemResponses);

        User user = userRepository.findById(userId).orElse(null);
        if (user != null && user.getEmail() != null && emailService != null) {
            String name = user.getName() != null ? user.getName() : "Customer";
            emailService.sendOrderConfirmation(user.getEmail(), name, response);
        }

        return response;
    }
    
    public List<Order> getOrdersByUser(Long userId) {
        return orderRepository.findByUserId(userId);
    }
}

package com.foodapp.service;

import com.foodapp.dto.OrderItemResponse;
import com.foodapp.dto.OrderResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@foodapp.com}")
    private String fromEmailId;

    public void sendOrderConfirmation(String toEmail, String username, OrderResponse order) {
        if (mailSender == null) {
            System.out.println("Email sending skipped: mail configuration missing.");
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmailId);
            message.setTo(toEmail);
            message.setSubject("Order Confirmation - FoodApp");

            StringBuilder body = new StringBuilder();
            body.append("Hello ").append(username).append(",\n\n");
            body.append("Your order has been placed successfully 🎉\n\n");
            body.append("Order ID: ").append(order.getId()).append("\n");
            body.append("Total Price: ₹").append(order.getTotalPrice()).append("\n\n");
            body.append("Items:\n");

            for (OrderItemResponse item : order.getItems()) {
                body.append("- ").append(item.getProductName())
                    .append(" × ").append(item.getQuantity())
                    .append(" → ₹").append(item.getPrice() * item.getQuantity()).append("\n");
            }

            body.append("\nThank you for ordering!");

            message.setText(body.toString());
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }
}

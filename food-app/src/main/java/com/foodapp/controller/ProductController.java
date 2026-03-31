package com.foodapp.controller;

import com.foodapp.model.Product;
import com.foodapp.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @PostMapping
    public ResponseEntity<?> addProduct(
            @RequestHeader(value = "role", defaultValue = "USER") String role,
            @RequestBody Product product) {
            
        if (!"ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied: Only ADMIN can add products");
        }
        
        return ResponseEntity.ok(productService.addProduct(product));
    }

    @PostMapping("/bulk")
    public List<Product> addProducts(@RequestBody List<Product> products,
                                    @RequestHeader("role") String role) {
        if (!"ADMIN".equals(role)) {
            throw new RuntimeException("Access Denied");
        }
        return productService.addProducts(products);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id, @RequestHeader(value = "role", defaultValue = "USER") String role) {
        if (!"ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied: Only ADMIN can delete products");
        }
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }
}

package com.fixora.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "Welcome to Fixora Backend!";
    }

    @GetMapping("/health")
    public String health() {
        return "Fixora Backend is Running Successfully!";
    }
}
package com.fixora.identity.service;

import java.util.Locale;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fixora.identity.dto.UserResponseDto;
import com.fixora.identity.entity.User;
import com.fixora.identity.mapper.UserMapper;
import com.fixora.identity.repository.UserRepository;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    // Constructor injection
    public UserService(
            UserRepository userRepository,
            UserMapper userMapper
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    // Find user by email and return DTO
    public Optional<UserResponseDto> findUserByEmail(String email) {

        String normalizedEmail = normalizeEmail(email);

        return userRepository.findByEmail(normalizedEmail)
                .map(userMapper::toResponseDto);
    }

    // Check whether email already exists
    public boolean emailExists(String email) {

        String normalizedEmail = normalizeEmail(email);

        return userRepository.existsByEmail(normalizedEmail);
    }

    // Normalize email
    private String normalizeEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email cannot be empty");
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }
}
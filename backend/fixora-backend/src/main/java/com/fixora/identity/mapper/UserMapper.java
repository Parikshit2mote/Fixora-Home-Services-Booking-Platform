package com.fixora.identity.mapper;

import org.springframework.stereotype.Component;

import com.fixora.identity.dto.UserResponseDto;
import com.fixora.identity.entity.User;

@Component
public class UserMapper {

    public UserResponseDto toResponseDto(User user) {

        return new UserResponseDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
package com.fixora.identity.dto;

import java.time.Instant;

import com.fixora.identity.enums.UserRole;
import com.fixora.identity.enums.UserStatus;

public record UserResponseDto(

        Long id,

        String fullName,

        String email,

        String phoneNumber,

        UserRole role,

        UserStatus status,

        Instant createdAt,

        Instant updatedAt

) {
}
package com.deliverylens.identity_access_service.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponseDto {

    private String token;

    private String tokenType;

    private UserResponseDto user;
}

const BASE_URL = "http://localhost:8081/api/auth";

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
}

export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

export const registerUser = async (
  userData: RegisterRequest
): Promise<UserResponse> => {
  const response = await fetch(
    `${BASE_URL}/register`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    }
  );

  const responseData = await response.json();

  if (!response.ok) {
    throw new Error(
      responseData.message ||
        "Unable to create the account."
    );
  }

  return responseData;
};


export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  user: UserResponse;
}

export const loginUser = async (
  loginData: LoginRequest
): Promise<LoginResponse> => {
  const response = await fetch(
    `${BASE_URL}/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginData),
    }
  );

  const responseData = await response.json();

  if (!response.ok) {
    throw new Error(
      responseData.message ||
        "Invalid email or password."
    );
  }

  return responseData;
};
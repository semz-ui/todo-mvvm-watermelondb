export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: any; output: any; }
};

/** Input for creating a new todo */
export type CreateTodoInput = {
  /** Description of the todo */
  description?: InputMaybe<Scalars['String']['input']>;
  /** Due date for the todo */
  dueDate?: InputMaybe<Scalars['DateTime']['input']>;
  /** Priority level: low, medium, or high */
  priority?: InputMaybe<Scalars['String']['input']>;
  /** Title of the todo */
  title: Scalars['String']['input'];
};

/** Input for user login */
export type LoginInput = {
  /** Country code for the phone number */
  countryCode: Scalars['String']['input'];
  /** User phone number */
  phoneNumber: Scalars['String']['input'];
};

/** Login response - returns verification token for OTP verification */
export type LoginResponse = {
  __typename?: 'LoginResponse';
  /** Response message */
  message: Scalars['String']['output'];
  /** Indicates whether OTP verification is required */
  requiresVerification: Scalars['Boolean']['output'];
  /** Verification token for OTP verification */
  verificationToken: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  /** Create a new todo */
  createTodo: TodoType;
  /** Delete a todo by ID */
  deleteTodo: Scalars['Boolean']['output'];
  /** Login user by phone number - sends OTP for verification */
  login: LoginResponse;
  /** Refresh access token using a valid refresh token */
  refreshTokens: TokenResponse;
  /** Register a new user with phone number and send OTP for verification */
  register: RegisterResponse;
  /** Update an existing todo */
  updateTodo: TodoType;
  /** Verify OTP and receive access and refresh tokens */
  verifyOtp: TokenResponse;
};


export type MutationCreateTodoArgs = {
  input: CreateTodoInput;
};


export type MutationDeleteTodoArgs = {
  id: Scalars['ID']['input'];
};


export type MutationLoginArgs = {
  input: LoginInput;
};


export type MutationRefreshTokensArgs = {
  input: RefreshTokenInput;
};


export type MutationRegisterArgs = {
  input: RegisterInput;
};


export type MutationUpdateTodoArgs = {
  id: Scalars['ID']['input'];
  input: UpdateTodoInput;
};


export type MutationVerifyOtpArgs = {
  input: VerifyOtpInput;
};

export type Query = {
  __typename?: 'Query';
  /** Health check for auth service */
  authHealth: Scalars['String']['output'];
  /** Get a todo by ID */
  todo: TodoType;
  /** Health check for todo service */
  todoHealth: Scalars['String']['output'];
  /** Get all todos for the current user */
  todos: Array<TodoType>;
};


export type QueryTodoArgs = {
  id: Scalars['ID']['input'];
};

/** Input for refreshing tokens */
export type RefreshTokenInput = {
  /** Refresh token to obtain new access tokens */
  refreshToken: Scalars['String']['input'];
};

/** Input for user registration */
export type RegisterInput = {
  /** Country code for the phone number */
  countryCode: Scalars['String']['input'];
  /** User phone number */
  phoneNumber: Scalars['String']['input'];
};

/** Response after registration with OTP sent */
export type RegisterResponse = {
  __typename?: 'RegisterResponse';
  /** Success message */
  message: Scalars['String']['output'];
  /** Token to be used for OTP verification */
  verificationToken: Scalars['String']['output'];
};

/** Todo item */
export type TodoType = {
  __typename?: 'TodoType';
  /** Creation timestamp */
  createdAt: Scalars['DateTime']['output'];
  /** Description of the todo */
  description?: Maybe<Scalars['String']['output']>;
  /** Due date for the todo */
  dueDate?: Maybe<Scalars['DateTime']['output']>;
  /** Unique identifier of the todo */
  id: Scalars['ID']['output'];
  /** Completion status of the todo */
  isCompleted: Scalars['Boolean']['output'];
  /** Priority level: low, medium, or high */
  priority: Scalars['String']['output'];
  /** Title of the todo */
  title: Scalars['String']['output'];
  /** Last update timestamp */
  updatedAt: Scalars['DateTime']['output'];
};

/** Token response containing access and refresh tokens */
export type TokenResponse = {
  __typename?: 'TokenResponse';
  /** JWT access token for authenticating API requests */
  accessToken: Scalars['String']['output'];
  /** JWT refresh token for obtaining new access tokens */
  refreshToken: Scalars['String']['output'];
};

/** Input for updating an existing todo */
export type UpdateTodoInput = {
  /** Description of the todo */
  description?: InputMaybe<Scalars['String']['input']>;
  /** Due date for the todo */
  dueDate?: InputMaybe<Scalars['DateTime']['input']>;
  /** Completion status of the todo */
  isCompleted?: InputMaybe<Scalars['Boolean']['input']>;
  /** Priority level: low, medium, or high */
  priority?: InputMaybe<Scalars['String']['input']>;
  /** Title of the todo */
  title?: InputMaybe<Scalars['String']['input']>;
};

/** Input for OTP verification */
export type VerifyOtpInput = {
  /** 6-digit OTP code sent via SMS */
  otp: Scalars['String']['input'];
  /** Verification token received from register or login */
  verificationToken: Scalars['String']['input'];
};

export type RegisterMutationVariables = Exact<{
  input: RegisterInput;
}>;


export type RegisterMutation = { __typename?: 'Mutation', register: { __typename?: 'RegisterResponse', message: string, verificationToken: string } };

export type LoginMutationVariables = Exact<{
  input: LoginInput;
}>;


export type LoginMutation = { __typename?: 'Mutation', login: { __typename?: 'LoginResponse', message: string, requiresVerification: boolean, verificationToken: string } };

export type VerifyOtpMutationVariables = Exact<{
  input: VerifyOtpInput;
}>;


export type VerifyOtpMutation = { __typename?: 'Mutation', verifyOtp: { __typename?: 'TokenResponse', accessToken: string, refreshToken: string } };

export type RefreshTokensMutationVariables = Exact<{
  input: RefreshTokenInput;
}>;


export type RefreshTokensMutation = { __typename?: 'Mutation', refreshTokens: { __typename?: 'TokenResponse', accessToken: string, refreshToken: string } };

export type AuthHealthQueryVariables = Exact<{ [key: string]: never; }>;


export type AuthHealthQuery = { __typename?: 'Query', authHealth: string };

export type TodoFieldsFragment = { __typename?: 'TodoType', id: string, title: string, description?: string | null, isCompleted: boolean, priority: string, dueDate?: any | null, createdAt: any, updatedAt: any };

export type GetTodosQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTodosQuery = { __typename?: 'Query', todos: Array<{ __typename?: 'TodoType', id: string, title: string, description?: string | null, isCompleted: boolean, priority: string, dueDate?: any | null, createdAt: any, updatedAt: any }> };

export type GetTodoQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetTodoQuery = { __typename?: 'Query', todo: { __typename?: 'TodoType', id: string, title: string, description?: string | null, isCompleted: boolean, priority: string, dueDate?: any | null, createdAt: any, updatedAt: any } };

export type CreateTodoMutationVariables = Exact<{
  input: CreateTodoInput;
}>;


export type CreateTodoMutation = { __typename?: 'Mutation', createTodo: { __typename?: 'TodoType', id: string, title: string, description?: string | null, isCompleted: boolean, priority: string, dueDate?: any | null, createdAt: any, updatedAt: any } };

export type UpdateTodoMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateTodoInput;
}>;


export type UpdateTodoMutation = { __typename?: 'Mutation', updateTodo: { __typename?: 'TodoType', id: string, title: string, description?: string | null, isCompleted: boolean, priority: string, dueDate?: any | null, createdAt: any, updatedAt: any } };

export type DeleteTodoMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteTodoMutation = { __typename?: 'Mutation', deleteTodo: boolean };

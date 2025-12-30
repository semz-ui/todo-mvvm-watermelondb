/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) {\n      message\n      verificationToken\n    }\n  }\n": typeof types.RegisterDocument,
    "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n      message\n      requiresVerification\n      verificationToken\n    }\n  }\n": typeof types.LoginDocument,
    "\n  mutation VerifyOtp($input: VerifyOtpInput!) {\n    verifyOtp(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n": typeof types.VerifyOtpDocument,
    "\n  mutation RefreshTokens($input: RefreshTokenInput!) {\n    refreshTokens(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n": typeof types.RefreshTokensDocument,
    "\n  query AuthHealth {\n    authHealth\n  }\n": typeof types.AuthHealthDocument,
    "\n  fragment TodoFields on TodoType {\n    id\n    title\n    description\n    isCompleted\n    priority\n    dueDate\n    createdAt\n    updatedAt\n  }\n": typeof types.TodoFieldsFragmentDoc,
    "\n  \n  query GetTodos {\n    todos {\n      ...TodoFields\n    }\n  }\n": typeof types.GetTodosDocument,
    "\n  \n  query GetTodo($id: ID!) {\n    todo(id: $id) {\n      ...TodoFields\n    }\n  }\n": typeof types.GetTodoDocument,
    "\n  \n  mutation CreateTodo($input: CreateTodoInput!) {\n    createTodo(input: $input) {\n      ...TodoFields\n    }\n  }\n": typeof types.CreateTodoDocument,
    "\n  \n  mutation UpdateTodo($id: ID!, $input: UpdateTodoInput!) {\n    updateTodo(id: $id, input: $input) {\n      ...TodoFields\n    }\n  }\n": typeof types.UpdateTodoDocument,
    "\n  mutation DeleteTodo($id: ID!) {\n    deleteTodo(id: $id)\n  }\n": typeof types.DeleteTodoDocument,
};
const documents: Documents = {
    "\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) {\n      message\n      verificationToken\n    }\n  }\n": types.RegisterDocument,
    "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n      message\n      requiresVerification\n      verificationToken\n    }\n  }\n": types.LoginDocument,
    "\n  mutation VerifyOtp($input: VerifyOtpInput!) {\n    verifyOtp(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n": types.VerifyOtpDocument,
    "\n  mutation RefreshTokens($input: RefreshTokenInput!) {\n    refreshTokens(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n": types.RefreshTokensDocument,
    "\n  query AuthHealth {\n    authHealth\n  }\n": types.AuthHealthDocument,
    "\n  fragment TodoFields on TodoType {\n    id\n    title\n    description\n    isCompleted\n    priority\n    dueDate\n    createdAt\n    updatedAt\n  }\n": types.TodoFieldsFragmentDoc,
    "\n  \n  query GetTodos {\n    todos {\n      ...TodoFields\n    }\n  }\n": types.GetTodosDocument,
    "\n  \n  query GetTodo($id: ID!) {\n    todo(id: $id) {\n      ...TodoFields\n    }\n  }\n": types.GetTodoDocument,
    "\n  \n  mutation CreateTodo($input: CreateTodoInput!) {\n    createTodo(input: $input) {\n      ...TodoFields\n    }\n  }\n": types.CreateTodoDocument,
    "\n  \n  mutation UpdateTodo($id: ID!, $input: UpdateTodoInput!) {\n    updateTodo(id: $id, input: $input) {\n      ...TodoFields\n    }\n  }\n": types.UpdateTodoDocument,
    "\n  mutation DeleteTodo($id: ID!) {\n    deleteTodo(id: $id)\n  }\n": types.DeleteTodoDocument,
};

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = gql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function gql(source: string): unknown;

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) {\n      message\n      verificationToken\n    }\n  }\n"): (typeof documents)["\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) {\n      message\n      verificationToken\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n      message\n      requiresVerification\n      verificationToken\n    }\n  }\n"): (typeof documents)["\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n      message\n      requiresVerification\n      verificationToken\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation VerifyOtp($input: VerifyOtpInput!) {\n    verifyOtp(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n"): (typeof documents)["\n  mutation VerifyOtp($input: VerifyOtpInput!) {\n    verifyOtp(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation RefreshTokens($input: RefreshTokenInput!) {\n    refreshTokens(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n"): (typeof documents)["\n  mutation RefreshTokens($input: RefreshTokenInput!) {\n    refreshTokens(input: $input) {\n      accessToken\n      refreshToken\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query AuthHealth {\n    authHealth\n  }\n"): (typeof documents)["\n  query AuthHealth {\n    authHealth\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  fragment TodoFields on TodoType {\n    id\n    title\n    description\n    isCompleted\n    priority\n    dueDate\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment TodoFields on TodoType {\n    id\n    title\n    description\n    isCompleted\n    priority\n    dueDate\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  \n  query GetTodos {\n    todos {\n      ...TodoFields\n    }\n  }\n"): (typeof documents)["\n  \n  query GetTodos {\n    todos {\n      ...TodoFields\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  \n  query GetTodo($id: ID!) {\n    todo(id: $id) {\n      ...TodoFields\n    }\n  }\n"): (typeof documents)["\n  \n  query GetTodo($id: ID!) {\n    todo(id: $id) {\n      ...TodoFields\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  \n  mutation CreateTodo($input: CreateTodoInput!) {\n    createTodo(input: $input) {\n      ...TodoFields\n    }\n  }\n"): (typeof documents)["\n  \n  mutation CreateTodo($input: CreateTodoInput!) {\n    createTodo(input: $input) {\n      ...TodoFields\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  \n  mutation UpdateTodo($id: ID!, $input: UpdateTodoInput!) {\n    updateTodo(id: $id, input: $input) {\n      ...TodoFields\n    }\n  }\n"): (typeof documents)["\n  \n  mutation UpdateTodo($id: ID!, $input: UpdateTodoInput!) {\n    updateTodo(id: $id, input: $input) {\n      ...TodoFields\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation DeleteTodo($id: ID!) {\n    deleteTodo(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteTodo($id: ID!) {\n    deleteTodo(id: $id)\n  }\n"];

export function gql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;
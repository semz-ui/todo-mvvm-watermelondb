import { gql } from '@apollo/client';

// Fragments
export const TODO_FRAGMENT = gql`
  fragment TodoFields on TodoType {
    id
    title
    description
    isCompleted
    priority
    dueDate
    createdAt
    updatedAt
  }
`;

// Queries
export const GET_TODOS = gql`
  ${TODO_FRAGMENT}
  query GetTodos {
    todos {
      ...TodoFields
    }
  }
`;

export const GET_TODO = gql`
  ${TODO_FRAGMENT}
  query GetTodo($id: ID!) {
    todo(id: $id) {
      ...TodoFields
    }
  }
`;

// Mutations
export const CREATE_TODO = gql`
  ${TODO_FRAGMENT}
  mutation CreateTodo($input: CreateTodoInput!) {
    createTodo(input: $input) {
      ...TodoFields
    }
  }
`;

export const UPDATE_TODO = gql`
  ${TODO_FRAGMENT}
  mutation UpdateTodo($id: ID!, $input: UpdateTodoInput!) {
    updateTodo(id: $id, input: $input) {
      ...TodoFields
    }
  }
`;

export const DELETE_TODO = gql`
  mutation DeleteTodo($id: ID!) {
    deleteTodo(id: $id)
  }
`;

import { ApolloClient, InMemoryCache, HttpLink, ApolloLink, Observable } from '@apollo/client';
import { ErrorLink } from '@apollo/client/link/error';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { tokenStorage } from '../../modules/auth/service/tokenStorage';

// Configure your GraphQL server URL here
export const GRAPHQL_URL = 'http://localhost:3000/graphql';

const httpLink = new HttpLink({
  uri: GRAPHQL_URL,
});

const authLink = new ApolloLink((operation, forward) => {
  return new Observable((observer) => {
    tokenStorage.getAccessToken().then((token) => {
      operation.setContext(({ headers = {} }) => ({
        headers: {
          ...headers,
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      }));

      forward(operation).subscribe({
        next: observer.next.bind(observer),
        error: observer.error.bind(observer),
        complete: observer.complete.bind(observer),
      });
    });
  });
});

const errorLink = new ErrorLink(({ error }) => {
  if (CombinedGraphQLErrors.is(error)) {
    error.errors.forEach(({ message, locations, path }) => {
      console.error(
        `[GraphQL error]: Message: ${message}, Location: ${JSON.stringify(locations)}, Path: ${path}`
      );
    });
  } else {
    console.error(`[Network error]: ${error}`);
  }
});

const link = ApolloLink.from([authLink, errorLink, httpLink]);

export const apolloClient = new ApolloClient({
  link,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'network-only',
    },
    query: {
      fetchPolicy: 'network-only',
    },
  },
});

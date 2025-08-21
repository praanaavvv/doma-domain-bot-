import { GraphQLClient, gql } from "graphql-request";
import { env } from "../config";

export const domaGql = new GraphQLClient(env.DOMA_SUBGRAPH_URL);

export const NAMES_QUERY = gql/* GraphQL */ `
  query Names($take: Int!, $skip: Int!, $tlds: [String!], $sortOrder: SortOrderType) {
    names(take: $take, skip: $skip, tlds: $tlds, sortOrder: $sortOrder) {
      items {
        name
        tld
        statistics { views favorites }
        listings {
          price
          currency { symbol }
          createdAt
        }
        offers {
          price
          currency { symbol }
          createdAt
        }
      }
      total
      hasMore
    }
  }
`;

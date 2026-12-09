"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const graphql_1 = require("graphql");
const post_1 = require("../post");
const query = new graphql_1.GraphQLObjectType({
    name: 'Root_Schema_Query',
    fields: {
        ...post_1.postGQLSchema.registerQuery()
    }
});
const mutation = new graphql_1.GraphQLObjectType({
    name: 'Root_Schema_Mutation',
    fields: {
        ...post_1.postGQLSchema.registerMutation()
    }
});
exports.schema = new graphql_1.GraphQLSchema({ query, mutation });

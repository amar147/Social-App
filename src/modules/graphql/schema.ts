import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { postGQLSchema } from "../post";

const query = new GraphQLObjectType({
    name:'Root_Schema_Query',
    fields:{
        ...postGQLSchema.registerQuery()
    }
})

const mutation = new GraphQLObjectType({
    name:'Root_Schema_Mutation',
    fields:{
        ...postGQLSchema.registerMutation()
    }
})


export const schema = new GraphQLSchema({query, mutation})
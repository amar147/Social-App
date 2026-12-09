import { GraphQLObjectType, GraphQLString } from "graphql";

export const getPost= new GraphQLObjectType({
    name:'OnePostResponse',
    fields:{
        content:{
            type:GraphQLString
        }
    }
})
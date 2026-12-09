import { postResolver } from "./post.reslover";
import * as postArgs from './post.args.gql'
import * as postTypes from './post.types.gql'

export class PostGQLSchema {
    constructor() {}

    registerQuery() {
        return {
            getPost:{
                type:postTypes.getPost,
                args:postArgs.getPost,
                resolve:postResolver.getPost
            }
        }

    }
    registerMutation() {
        return {
            getPost:{
                type:postTypes.getPost,
                args:postArgs.getPost,
                resolve:postResolver.getPost
            }
        }
    }


}
export const postGQLSchema = new PostGQLSchema();
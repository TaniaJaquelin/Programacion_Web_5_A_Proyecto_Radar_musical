import {client} from "../../conf/axios";
import type { Login } from "../../types/login";
import type { Register } from "../../types/register.ts";

//this function is in a develop state (is missing the data-types and testing)
export const RegisterUser = async(data:Register)=>{
    try{
        const response = await client.post("/auth/register", data);
        if (response.status!==201) {
            //TODO: implement toast service
            return null;
        }
        return response.data;
    }catch(error){
        console.log(error);
        //TODO: implement toast service
        return null;
    }
}

//this function is in a develop state (is missing the data-types and testing)
export const loginUser = async(data:Login)=>{
    try{
        const response = await client.post("/auth/login", data);
        if (response.status!==202) {
            //TODO: implement toast service
            return null;
        }
        return response.data;
    }catch(error){
        console.log(error);
        //TODO: implement toast service
        return null;
    }
}
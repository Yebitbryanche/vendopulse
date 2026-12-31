import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

export const get_posts = async ( page:number, limit:number, id?:string) => {
    console.log(apiUrl)
    try{
        const response = await axios.get(`${apiUrl}/posts/all`)
        return response.data
    }
    catch(e:any){
        console.error(e.response.data)
    }
}
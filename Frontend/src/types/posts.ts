export type PostMediaType = {
    file_length:number
    height:number
    id:string
    mime_type:string
    r2_key:string
    url:string
    width:number

}

export type StoreType = {
    business_name:string
    logo_url:string
}

export type ProductType = {
    id:string
    caption:string
    expired_at:string
    created_at:string
    post_type:string
    media:[PostMediaType]
    store:StoreType
}

export type PostResponse = {
    has_next:boolean
    has_prev:boolean
    items:ProductType
    limit:number
    page:number
    total:number
    total_pages:number
}
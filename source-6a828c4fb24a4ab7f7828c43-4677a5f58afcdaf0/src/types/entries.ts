export type Profile = "Abhishek" | "Amay";
export type Entry = {id:string;kind:"report"|"note";author:Profile;date:string;title:string;content:string;status:"draft"|"submitted"|"reviewed"|"published";createdAt:string;updatedAt:string};

import type {Profile} from "../types/entries";
export function profileForPath(path:string):Profile{
 return path.replace(/\/+$/,"").toLowerCase()==="/founder"?"Amay":"Abhishek";
}
export function profilePath(profile:Profile):"/employee"|"/founder"{
 return profile==="Amay"?"/founder":"/employee";
}

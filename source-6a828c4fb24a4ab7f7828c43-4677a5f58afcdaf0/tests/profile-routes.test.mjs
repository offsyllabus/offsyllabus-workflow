import test from "node:test";
import assert from "node:assert/strict";
import {profileForPath,profilePath} from "../src/utils/profileRoutes.ts";
test("direct profile links select the requested workspace",()=>{
 assert.equal(profileForPath("/employee"),"Abhishek");
 assert.equal(profileForPath("/founder"),"Amay");
 assert.equal(profileForPath("/founder/"),"Amay");
 assert.equal(profileForPath("/"),"Abhishek");
 assert.equal(profilePath("Abhishek"),"/employee");
 assert.equal(profilePath("Amay"),"/founder");
});

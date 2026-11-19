//Q1. Extract a portion of a string

let language = "JavaScript Automation";
let s1= language.slice(0,4);
let s2= language.slice(4,10);
let s3= language.slice(11,21);
console.log(s1);
console.log(s2);
console.log(s3);

//Q2. Difference between slice and substring
//Predict the output without executing:
let str = "JavaScript";

console.log(str.slice(0, 4)); //Java
console.log(str.substring(0, 4)); //Java

console.log(str.slice(-6)); // Script
console.log(str.substring(-6)); // JavaScript

//Q3. Replace a word

let message = "I am learning Selenium";
let replaced = message.replace("Selenium", "Playwright");
console.log(replaced);
let replaced1 = message.replace("learning", "mastering");
console.log(replaced1);

//Q4. Split a string
let employees = "Ajit,Nikita,Rahul,Amit";
let empArray = employees.split(",");
let first = empArray[0];
let last = empArray[empArray.length-1];
console.log(empArray);
console.log(first);
console.log(last);

//Q5. Find the position of a character
let company = "Infosys Technologies";
let indexI = company.indexOf("I");
let indexs = company.indexOf("s");
let indexT = company.indexOf("Technologies");
let indexG = company.indexOf("Google");
console.log(indexI);
console.log(indexs);
console.log(indexT);
console.log(indexG);

//Q6. Real-world SDET interview question
let workOrder = "WOP-2026-12345";

let w1 = workOrder.slice(0,3);
let w2 = workOrder.slice(4,8); 
let w3 = workOrder.slice(9,14);
console.log(w1);
console.log(w2);
console.log(w3);
let num = Number(w2);
console.log(num);
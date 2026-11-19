//Q1. Convert to uppercase and lowercase
let language = "JavaScript";
console.log(language.toUpperCase());
console.log(language.toLowerCase());


//Q2. Remove unwanted spaces
let username = "   Ajit Singh   ";
console.log(username.trim());

//Q3. Check whether a string contains a word
let message = "I am learning JavaScript for automation testing";
console.log(message.includes("JavaScript"));
console.log(message.includes("Python"));
console.log(message.includes("automation"));

//Q4. Check the beginning and ending of a string
let url = "https://www.infosys.com";
console.log(url.startsWith("https"));
console.log(url.endsWith(".com"));
console.log(url.startsWith("http"));

//Q5. Real-world SDET question
let actualMessage = "   Work Order Created Successfully   ";
let expectedMessage = "Work Order Created Successfully";
let actualMessageTrimmed = actualMessage.trim();
if(actualMessageTrimmed === expectedMessage) {
    console.log("Test Passed");
}
else {
    console.log("Test Failed");
} 

//Q6. Predict the output (Interview-style)
let str = "  JavaScript Automation  ";

console.log(str.length); // 25
console.log(str.trim().length); //21
console.log(str.toUpperCase()); //  JAVASCRIPT AUTOMATION
console.log(str.includes("Script"));// true
console.log(str.startsWith("Java"));// false
console.log(str.trim().startsWith("Java"));// true  
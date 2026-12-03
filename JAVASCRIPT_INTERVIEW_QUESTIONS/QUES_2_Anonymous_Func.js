// Simple function syntax
function Mydetails(name,age){
    console.log("Hello My name is " + name + " and I am " + age + " years old");                                                                                            
}

Mydetails("Ajit Singh", 25);

//OR

function MyDetails2(name, age){
    return "Hello My name is " + name + " and I am " + age + " years old";
}

const print = MyDetails2("Nikita Singh", 22);
console.log(print);

// Anonymous function syntax
const MyDetails3 = function(name, age)
{
    console.log("Hello My name is " + name + " and I am " + age + " years old");
}
MyDetails3("Avantika Singh", 21);

//An anonymous function in JavaScript is a function without a name. 
// It is commonly used as a function expression, assigned to variables,
//  passed as callback functions, and used in event handling.

//Arrow function syntax
const MyDetails4 = (name, age) => {
    console.log("Hello My name is " + name + " and I am " + age + " years old");
}
MyDetails4("Nirvika Rana", 1);
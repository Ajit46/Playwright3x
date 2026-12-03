const person = {
    name: "Ajit Singh",
    age: 25,
    greet: function(){
        console.log("Hello My name is " + this.name + " and I am " + this.age + " years old");
    }
}

person.greet();
console.log(person.name);


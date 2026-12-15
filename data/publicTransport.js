export class Bus {
    constructor(velocity, line, yearOfProduction){
        if(!Array.isArray(line)){
            throw new TypeError("line must be an array!")
        }
        this.velocity = velocity;
        this.line = line;
        this.yearOfProduction = yearOfProduction
    }
}

export class Tram {
    constructor(velocity, line, yearOfProduction){
        if(!Array.isArray(line)){
            throw new TypeError("line must be an array!")
        }
        if(!line.startsWith("T")){
            throw new TypeError("Tram must be using Tramline!")
        }
        this.velocity = velocity;
        this.line = line;
        this.yearOfProduction = yearOfProduction
    }
}
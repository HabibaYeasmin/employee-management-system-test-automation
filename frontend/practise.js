function orderFood() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve("Food is ready!");
        }, 3000);
    });
}

async function eatFood() {
    console.log("Food ordered");

    const food = await orderFood();

    console.log(food);
    console.log("Eating food");
}

eatFood();
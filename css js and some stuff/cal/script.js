
const buttons = document.querySelectorAll(".key");
const screen = document.getElementById("screendiv");

let value = "";
let open = 0;
let isResult = false;

const operators = ["+", "-", "*", "/"];

// -------------------------------
// BUTTON HANDLING
// -------------------------------

buttons.forEach(button => {
    button.addEventListener("mousedown", (event) => {
        event.preventDefault();
    });
    button.addEventListener("click", () => {

        const text = button.textContent;
        handleInput(text);
    });
});

//-------------------------------
// key binding
//-------------------------------
document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (key === "Enter" || key === "=") {
        handleInput("=");
    }
    else if (key === "Escape") {
        handleInput("AC");
    }
})
screen.addEventListener("input", () => {
    const allowed = /^[0-9+\-*/().%]*$/;

    if (!allowed.test(screen.value)) {
        screen.value = "Invalid Input";
        value = "";
        isResult = true;
        open = 0;
        return;
    }

    value = screen.value;

    // Recalculate unmatched opening brackets
    open = 0;
    for (const ch of value) {
        if (ch === "(") open++;
        else if (ch === ")" && open > 0) open--;
    }
});// we used this event listener to update the value variable whenever the user types in the input field, ensuring that the calculator's state remains consistent with the displayed value.
// mota mota is liye use kiiye kyuki joh humara unhandle keybinding hai voh humari value me update ho jaye 

function handleInput(text) {
    // ALL CLEAR
    if (text === "AC") {
        value = "";
        open = 0;
        isResult = false;
    }

    // DELETE LAST CHARACTER
    else if (text === "C") {
        const start = screen.selectionStart;
        const end = screen.selectionEnd;

        if (start !== end) {
            // Delete selected text
            value = value.slice(0, start) + value.slice(end);
            screen.value = value;
            screen.setSelectionRange(start, start);
        }
        else if (start > 0) {
            // Delete character before cursor
            value = value.slice(0, start - 1) + value.slice(start);
            screen.value = value;
            screen.setSelectionRange(start - 1, start - 1);
        }

        screen.focus();
        isResult = false;

        // Recalculate unmatched opening brackets
        open = 0;
        for (const ch of value) {
            if (ch === "(") open++;
            else if (ch === ")" && open > 0) open--;
        };
    }

    // EVALUATE
    else if (text === "=") {
        if (value !== "") {
            try {
                const expression = prepareExpression(value);
                value = String(evaluate(expression));
                open = 0;
                isResult = true;
            } catch (error) {
                value = "Error";
                open = 0;
                isResult = true;
            }
        }
    }

    // BRACKET BUTTON
    else if (text === "()") {

        if (isResult) {
            value = "";
            open = 0;
            isResult = false;
        }

        const last = value[value.length - 1];

        if (
            value === "" ||
            operators.includes(last) ||
            last === "("
        ) {
            value += "(";
            open++;
        }

        else if (
            (last >= "0" && last <= "9") ||
            last === ")"
        ) {
            if (open > 0) {
                value += ")";
                open--;
            } else {
                value += "(";
                open++;
            }
        }
    }

    // NUMBER / OPERATOR INPUT
    else {

        // Handle result before accepting new input
        if (isResult) {

            if (!operators.includes(text)) {
                value = "";
                open = 0;
            }

            isResult = false;
        }

        // HANDLE OPENING BRACKET
        if (text === "(") {
            value += "(";
            open++;
        }

        // HANDLE CLOSING BRACKET
        else if (text === ")" && open > 0) {
            value += ")";
            open--;
        }

        // HANDLE NUMBERS AND OPERATORS
        else if (text !== ")") {

            // Replace consecutive operators
            if (
                "+-*/%".includes(text) &&
                "+-*/%".includes(value[value.length - 1])
            ) {
                value = value.slice(0, -1);
            }

            updateScreenPointer(text);
        }
    }

    screen.value = value;
}

// -------------------------------
// PREPARE EXPRESSION
// -------------------------------

function prepareExpression(input) {

    let expression = "";

    for (let i = 0; i < input.length; i++) {

        const current = input[i];
        const previous = input[i - 1];

        const previousIsDigit =
            previous >= "0" && previous <= "9";

        const currentIsDigit =
            current >= "0" && current <= "9";

        // Number followed by opening bracket
        if (current === "(" &&
            (previousIsDigit || previous === ")")) {
            expression += "*";
        }
        // Closing bracket followed by number
        if (currentIsDigit && previous === ")") {
            expression += "*";
        }

        expression += current;
    }

    return expression;
}


// -------------------------------
// OPERATOR PRECEDENCE
// -------------------------------

function precedence(op) {
    if (op === "+" || op === "-") return 1;
    if (op === "*" || op === "/") return 2;
    return 0;
}


// -------------------------------
// CALCULATIONS
// -------------------------------

function calculate(a, b, op) {

    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "*") return a * b;

    if (op === "/") {
        if (b === 0) {
            throw new Error("Division by zero");
        }

        return a / b;
    }
}


// -------------------------------
// EVALUATOR
// TWO STACK APPROACH
// -------------------------------

function evaluate(expression) {

    let nums = [];
    let ops = [];

    for (let i = 0; i < expression.length; i++) {

        let ch = expression[i];

        if (ch === " ") continue;

        // READ NUMBER
        if (
            ch === "-" &&
            (i === 0 || expression[i - 1] === "(")
        ) {
            let num = "-";
            i++;

            // Read the number after minus
            while (
                i < expression.length &&
                (
                    (expression[i] >= "0" && expression[i] <= "9") ||
                    expression[i] === "."
                )
            ) {
                num += expression[i];
                i++;
            }

            if (num === "-" || !Number.isFinite(Number(num))) {
                throw new Error("Invalid negative number");
            }

            nums.push(Number(num));
            i--;
        }

        // READ NUMBER
        else if ((ch >= "0" && ch <= "9") || ch === ".") {

            let num = "";

            while (
                i < expression.length &&
                (
                    (expression[i] >= "0" && expression[i] <= "9") ||
                    expression[i] === "."
                )
            ) {
                num += expression[i];
                i++;
            }

            const number = Number(num);

            if (!Number.isFinite(number)) {
                throw new Error("Invalid number");
            }

            nums.push(number);
            i--;
        }
        // OPENING BRACKET
        else if (ch === "(") {
            ops.push(ch);
        }

        // CLOSING BRACKET
        else if (ch === ")") {

            while (
                ops.length > 0 &&
                ops[ops.length - 1] !== "("
            ) {
                if (nums.length < 2) {
                    throw new Error("Invalid expression");
                }

                let b = nums.pop();
                let a = nums.pop();
                let op = ops.pop();

                nums.push(calculate(a, b, op));
            }

            if (ops.length === 0) {
                throw new Error("Mismatched parentheses");
            }

            ops.pop();
        }

        // OPERATORS
        else if ("+-*/".includes(ch)) {

            while (
                ops.length > 0 &&
                ops[ops.length - 1] !== "(" &&
                precedence(ops[ops.length - 1]) >= precedence(ch)
            ) {
                if (nums.length < 2) {
                    throw new Error("Invalid expression");
                }

                let b = nums.pop();
                let a = nums.pop();
                let op = ops.pop();

                nums.push(calculate(a, b, op));
            }

            ops.push(ch);
        }

        else {
            throw new Error("Invalid character");
        }
    }

    // PROCESS REMAINING OPERATORS
    while (ops.length > 0) {

        if (ops[ops.length - 1] === "(") {
            throw new Error("Mismatched parentheses");
        }

        if (nums.length < 2) {
            throw new Error("Invalid expression");
        }

        let b = nums.pop();
        let a = nums.pop();
        let op = ops.pop();

        nums.push(calculate(a, b, op));
    }

    if (nums.length !== 1) {
        throw new Error("Invalid expression");
    }

    return nums[0];
}

// -------------------------------
// pointer on screen
// -------------------------------

function updateScreenPointer(text) {
    const start = screen.selectionStart;
    const end = screen.selectionEnd;

    value =
        value.slice(0, start) +
        text +
        value.slice(end);

    screen.value = value;

    const newPosition = start + text.length;

    screen.setSelectionRange(newPosition, newPosition);
    screen.focus();
}

let currentFunction = null;
let scale = 20;
let offsetX = 0;
let offsetY = 0;
let equationHistory = [];
let tangentPoint = null;
let darkMode = false;
function makeFunction() {
    let equation = document.getElementById("equation").value;
    equation = equation.replace(/\^/g, "**");
    equation = equation.replace(/\bln\s*\(/g, "log(");
    equation = equation.replace(/\bpi\b/gi, "PI");
    let f = new Function("x",
        "with(Math) { return (" + equation + "); }"
    );
    return f;
}
function saveHistory(equation) {
    if (!equationHistory.includes(equation)) {
        equationHistory.push(equation);
    }
    let history = document.getElementById("history");
    history.innerHTML =
        '<option value="">Select previous equation</option>';
    for (let i = 0; i < equationHistory.length; i++) {
        let option = document.createElement("option");
        option.value = equationHistory[i];
        option.textContent = equationHistory[i];
        history.appendChild(option);
    }
}
function loadHistory() {
    let equation = document.getElementById("history").value;
    if (equation !== "") {
        document.getElementById("equation").value = equation;
        drawGraph();
    }
}
function drawGraph() {
    let canvas = document.getElementById("graph");
    let ctx = canvas.getContext("2d");
    let width = canvas.width;
    let height = canvas.height;
    let centerX = width / 2 + offsetX;
    let centerY = height / 2 + offsetY;
    try {
        currentFunction = makeFunction();
        let test = currentFunction(0);
        if (!isFinite(test)) {
            throw new Error("Invalid function");
        }
        saveHistory(document.getElementById("equation").value);
        ctx.clearRect(0, 0, width, height);
        if (darkMode) {
            ctx.fillStyle = "#252538";
        } else {
            ctx.fillStyle = "white";
        }
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = darkMode ? "#44445a" : "#eeeeee";
        ctx.lineWidth = 1;
        for (let x = 0; x <= width; x += scale) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y <= height; y += scale) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        ctx.strokeStyle = darkMode ? "white" : "#333333";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(width, centerY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(centerX, 0);
        ctx.lineTo(centerX, height);
        ctx.stroke();

        // Axis numbers
        ctx.fillStyle = darkMode ? "white" : "#444444";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        for (let x = -30; x <= 30; x++) {
            let position = centerX + x * scale;
            if (x !== 0 && position >= 0 && position <= width) {
                ctx.fillText(x, position, centerY + 18);
            }
        }
        ctx.textAlign = "right";
        for (let y = -20; y <= 20; y++) {
            let position = centerY - y * scale;
            if (y !== 0 && position >= 0 && position <= height) {
                ctx.fillText(y, centerX - 8, position + 4);
            }
        }
        ctx.beginPath();
        ctx.strokeStyle = "#7254d6";
        ctx.lineWidth = 3;
        let firstPoint = true;
        let previousY = 0;
        for (let px = 0; px <= width; px++) {
            let x = (px - centerX) / scale;
            let y = currentFunction(x);
            let py = centerY - y * scale;
            if (isFinite(py) && Math.abs(py) < height * 5) {
                if (firstPoint || Math.abs(py - previousY) > 100) {
                    ctx.moveTo(px, py);
                } else {
                    ctx.lineTo(px, py);
                }
                firstPoint = false;
                previousY = py;
            } else {
                firstPoint = true;
            }
        }
        ctx.stroke();
        if (tangentPoint !== null) {
            drawTangentOnGraph();
        }
    }
    catch (error) {
        currentFunction = null;
        alert("Invalid equation! Please check your equation.");
    }
}
function clearGraph() {
    let canvas = document.getElementById("graph");
    let ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    currentFunction = null;
    tangentPoint = null;
    document.getElementById("rootResult").textContent =
        "Roots will appear here.";
    document.getElementById("slopeResult").textContent =
        "Slope will appear here.";
    document.getElementById("areaResult").textContent =
        "Area will appear here.";
    document.getElementById("functionResult").textContent =
        "Function value will appear here.";
    document.getElementById("tangentResult").textContent =
        "Tangent information will appear here.";
    document.getElementById("maxMinResult").textContent =
        "Maximum and minimum points will appear here.";
}
function exportPNG() {
    let canvas = document.getElementById("graph");
    let link = document.createElement("a");
    link.download = "Graphify.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
}
function exportCSV() {
    if (!currentFunction) {
        alert("Please plot a graph first!");
        return;
    }
    let csv = "X,Y\n";
    for (let x = -15; x <= 15; x += 0.1) {
        let y = currentFunction(x);
        if (isFinite(y)) {
            csv += x.toFixed(2) + "," + y.toFixed(4) + "\n";
        }
    }
    let file = new Blob([csv], { type: "text/csv" });
    let link = document.createElement("a");
    link.href = URL.createObjectURL(file)
    link.download = "Graphify_Data.csv";
    link.click();
    URL.revokeObjectURL(link.href);
}
function evaluateFunction() {
    if (!currentFunction) {
        alert("Please plot a graph first!");
        return;
    }
    let x = Number(document.getElementById("functionX").value);
    let y = currentFunction(x);
    let result = document.getElementById("functionResult");
    if (isFinite(y)) {
        result.textContent =
            "f(" + x + ") = " + y.toFixed(4);
    } else {
        result.textContent =
            "Function is undefined at this value.";
    }
}
function drawTangent() {
    if (!currentFunction) {
        alert("Please plot a graph first!");
        return;
    }
    let x = Number(document.getElementById("tangentX").value);
    let h = 0.001;
    let y = currentFunction(x);
    let slope =
        (currentFunction(x + h) - currentFunction(x - h)) / (2 * h);
    if (!isFinite(y) || !isFinite(slope)) {
        document.getElementById("tangentResult").textContent =
            "Cannot draw tangent at this point.";
        return;
    }
    tangentPoint = x;
    document.getElementById("tangentResult").textContent =
        "Point: (" + x.toFixed(3) + ", " + y.toFixed(3) + ")" +
        " | Slope: " + slope.toFixed(4);
    drawGraph();
}
function drawTangentOnGraph() {
    let canvas = document.getElementById("graph");
    let ctx = canvas.getContext("2d");
    let width = canvas.width;
    let height = canvas.height;
    let centerX = width / 2 + offsetX;
    let centerY = height / 2 + offsetY;
    let x = tangentPoint;
    let y = currentFunction(x);
    let h = 0.001;
    let slope =(currentFunction(x + h) - currentFunction(x - h)) / (2 * h);
    let px = centerX + x * scale;
    let py = centerY - y * scale;
    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, py + slope * px);
    ctx.lineTo(width, py - slope * (width - px));
    ctx.stroke();
    ctx.fillStyle = "red";
    ctx.beginPath()
    ctx.arc(px, py, 5, 0, 2 * Math.PI);
    ctx.fill();
}
function findMaxMin() {
    if (!currentFunction) {
        alert("Please plot a graph first!");
        return;
    }
    let maximum = -Infinity;
    let minimum = Infinity;
    let maxX = 0;
    let minX = 0;
    for (let x = -15; x <= 15; x += 0.01) {
        let y = currentFunction(x);
        if (isFinite(y)) {
            if (y > maximum) {
                maximum = y;
                maxX = x;
            }
            if (y < minimum) {
                minimum = y;
                minX = x;
            }
        }
    }
    let result = document.getElementById("maxMinResult");
    if (maximum === -Infinity) {
        result.textContent = "No valid points found.";
        return;
    }
    result.innerHTML =
        "Maximum: (" + maxX.toFixed(3) + ", " +
        maximum.toFixed(3) + ")" +
        "<br><br>" +
        "Minimum: (" + minX.toFixed(3) + ", " +
        minimum.toFixed(3) + ")";
}
let canvas = document.getElementById("graph");
canvas.addEventListener("wheel", function(event) {
    event.preventDefault();
    if (event.deltaY < 0) {
        scale = scale * 1.1;
    } else {
        scale = scale / 1.1;
    }
    if (scale < 5) {
        scale = 5;
    }
    if (scale > 100) {
        scale = 100;
    }
    if (currentFunction) {
        drawGraph();
    }
});
let dragging = false;
let lastX = 0;
let lastY = 0;
canvas.addEventListener("pointerdown", function(event) {
    dragging = true;
    lastX = event.offsetX;
    lastY = event.offsetY;
    canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", function(event) {
    if (dragging) {
        let newX = event.offsetX;
        let newY = event.offsetY;
        offsetX += newX - lastX;
        offsetY += newY - lastY;
        lastX = newX;
        lastY = newY;
        if (currentFunction) {
            drawGraph();
        }
    }
});
canvas.addEventListener("pointerup", function() {
    dragging = false;
});
canvas.addEventListener("pointercancel", function() {
    dragging = false;
});
function resetZoom() {
    scale = 20;
    offsetX = 0;
    offsetY = 0;
    tangentPoint = null;
    if (currentFunction) {
        drawGraph();
    }
}
function toggleDarkMode() {
    darkMode = !darkMode;
    document.body.classList.toggle("dark-mode");
    if (currentFunction) {
        drawGraph();
    }
}
function findRoots() {
    if (!currentFunction) {
        alert("Please plot a valid graph first!");
        return;
    }
    let roots = [];
    let x = -15;
    let step = 0.05;
    while (x < 15) {
        let y1 = currentFunction(x);
        let y2 = currentFunction(x + step);
        if (isFinite(y1) && isFinite(y2)) {
            if (y1 * y2 < 0) {
                let low = x;
                let high = x + step;
                for (let i = 0; i < 40; i++) {
                    let middle = (low + high) / 2;
                    let middleY = currentFunction(middle)
                    let lowY = currentFunction(low);
                    if (lowY * middleY <= 0) {
                        high = middle;
                    } else {
                        low = middle;
                    }
                }
                let root = (low + high) / 2;
                if (roots.length === 0 ||
                    Math.abs(root - roots[roots.length - 1]) > 0.1) {
                    roots.push(root);
                }
            }
        }
        x += step;
    }
    let yIntercept = currentFunction(0);
    let message = "X-intercepts: ";
    if (roots.length === 0) {
        message += "No roots found.";
    } else {
        for (let i = 0; i < roots.length; i++) {
            message += roots[i].toFixed(3) + " , ";
        }
    }
    message += "<br><br>Y-intercept: " + yIntercept.toFixed(3);
    document.getElementById("rootResult").innerHTML = message;
}
function calculateSlope() {
    if (!currentFunction) {
        alert("Please plot a valid graph first!");
        return;
    }
    let x = Number(document.getElementById("slopeX").value);
    let h = 0.001;
    let y1 = currentFunction(x + h);
    let y2 = currentFunction(x - h);
    let slope = (y1 - y2) / (2 * h);
    if (isFinite(slope)) {
        document.getElementById("slopeResult").textContent =
            "Slope at X = " + x + " is " + slope.toFixed(4);
    } else {
        document.getElementById("slopeResult").textContent =
            "Cannot calculate slope.";
    }
}
function calculateArea() {
    if (!currentFunction) {
        alert("Please plot a valid graph first!")
        return;
    }
    let a = Number(document.getElementById("startX").value);
    let b = Number(document.getElementById("endX").value);
    if (!isFinite(a) || !isFinite(b) || a === b) {
        alert("Please enter two different valid X values!");
        return;
    }
    let totalArea = 0;
    let parts = 1000;
    let width = (b - a) / parts;
    for (let i = 0; i < parts; i++) {
        let x1 = a + i * width;
        let x2 = x1 + width;
        let y1 = currentFunction(x1);
        let y2 = currentFunction(x2);
        if (!isFinite(y1) || !isFinite(y2)) {
            document.getElementById("areaResult").textContent =
                "Cannot calculate area in this interval.";
            return;
        }
        let area = ((y1 + y2) / 2) * width;
        totalArea += area;
    }
    document.getElementById("areaResult").textContent =
        "Approximate signed area = " + totalArea.toFixed(4);
}
window.onload = function() {
    document.getElementById("equation").value = "x^2";
    drawGraph();
};
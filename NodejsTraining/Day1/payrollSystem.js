// ---------------------
// CUSTOM ERRORS
// ---------------------
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}

class SalaryError extends Error {
    constructor(message) {
        super(message);
        this.name = "SalaryError";
    }
}

// ---------------------
// EMPLOYEE CLASS
// ---------------------
class Employee {
    static company = "TechCorp Inc";
    
    constructor(name, baseSalary) {
        if (!name || !baseSalary) {
            throw new ValidationError("Name and Base Salary are required");
        }
        
        baseSalary = Number(baseSalary);
        if (isNaN(baseSalary) || baseSalary <= 0) {
            throw new SalaryError("Base Salary must be a valid positive number");
        }
        
        this.name = name;
        this.baseSalary = baseSalary;
        this.employeeId = 'EMP' + Math.random().toString(36).substr(2, 9);
    }
    
    calculateSalary = () => this.baseSalary;
}

// ---------------------
// MANAGER CLASS (INHERITANCE)
// ---------------------
class Manager extends Employee {
    constructor(name, baseSalary, allowances = []) {
        super(name, baseSalary);
        
        if (!Array.isArray(allowances)) {
            throw new ValidationError("Allowances must be an array");
        }
        
        this.allowances = [...allowances];
    }
    
    calculateSalary = () => {
        const totalAllowances = this.allowances.reduce((sum, allowance) => sum + allowance, 0);
        return this.baseSalary + totalAllowances;
    }
    
    getAllowancesSummary = () => {
        return this.allowances.map((allowance, index) => 
            `Allowance ${index + 1}: Rs.${allowance.toFixed(2)}`
        );
    }
}

// ---------------------
// PAYROLL CLASS
// ---------------------
class Payroll {
    constructor() {
        this.employees = [];
    }
    
    addEmployees = (...newEmployees) => {
        newEmployees.forEach(employee => {
            if (!(employee instanceof Employee)) {
                throw new ValidationError("Invalid employee object");
            }
            this.employees = [...this.employees, employee];
        });
    }
    
    calculateTotalSalary = (employee) => {
        return employee.calculateSalary();
    }
    
    generateSalarySummary = (employee, bonusAmount = 0) => {
        const baseSalary = employee.baseSalary;
        const totalSalary = this.calculateTotalSalary(employee) + bonusAmount;
        
        let summary = {
            name: employee.name,
            employeeId: employee.employeeId,
            baseSalary: baseSalary,
            bonus: bonusAmount,
            totalSalary: totalSalary
        };
        
        if (employee instanceof Manager) {
            summary.allowances = employee.allowances;
            summary.totalAllowances = employee.allowances.reduce((sum, allowance) => sum + allowance, 0);
        }
        
        return summary;
    }
}

// -----------------------------
// CLOSURE: BONUS CALCULATOR
// -----------------------------
function createBonusCalculator(bonusPercentage) {
    return (baseSalary) => {
        return (baseSalary * bonusPercentage) / 100;
    };
}

// -----------------------------
// SALARY DISBURSEMENT WITH TIMER
// -----------------------------
function startSalaryDisbursement(payroll, bonusPercentage = 0) {
    const calculateBonus = createBonusCalculator(bonusPercentage);
    let monthCount = 0;
    
    console.log("Starting monthly salary disbursement...");
    
    const timer = setInterval(() => {
        monthCount++;
        console.log("\n" + "=".repeat(50));
        console.log("MONTHLY SALARY DISBURSEMENT - MONTH " + monthCount);
        console.log("Company: " + Employee.company);
        console.log("=".repeat(50));
        
        payroll.employees.forEach(employee => {
            const bonusAmount = calculateBonus(employee.baseSalary);
            const salarySummary = payroll.generateSalarySummary(employee, bonusAmount);
            
            console.log("\nEmployee: " + salarySummary.name);
            console.log("Employee ID: " + salarySummary.employeeId);
            console.log("Base Salary: Rs." + salarySummary.baseSalary.toFixed(2));
            
            if (employee instanceof Manager) {
                console.log("Allowances: Rs." + salarySummary.totalAllowances.toFixed(2));
                employee.getAllowancesSummary().forEach(allowance => {
                    console.log("  " + allowance);
                });
            }
            
            console.log("Bonus (" + bonusPercentage + "%): Rs." + salarySummary.bonus.toFixed(2));
            console.log("Total Salary: Rs." + salarySummary.totalSalary.toFixed(2));
            console.log("-".repeat(30));
        });
        
        console.log("End of Month " + monthCount + " disbursement");
        console.log("=".repeat(50));
        
        if (monthCount === 3) {
            clearInterval(timer);
            console.log("\nSalary disbursement completed for 3 months.");
        }
    }, 2000);
    
    return timer;
}

// -----------------------------
// EXECUTION (TEST SCENARIO)
// -----------------------------
try {
    const employee1 = new Employee("John Doe", "50000");
    const employee2 = new Employee("Jane Smith", "45000");
    const manager1 = new Manager("Robert Brown", "80000", [15000, 5000, 3000]);
    const manager2 = new Manager("Alice Johnson", "75000", [12000, 4000]);
    
    const payroll = new Payroll();
    payroll.addEmployees(employee1, employee2, manager1, manager2);
    
    startSalaryDisbursement(payroll, 10);
    
} catch (error) {
    if (error instanceof ValidationError || error instanceof SalaryError) {
        console.error("Error: " + error.message);
    } else {
        console.error("Unexpected error: " + error);
    }
}
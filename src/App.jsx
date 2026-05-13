import React, { useState } from 'react';
import './index.css';

export default function App() {
  // Simple separate states for form fields
  const [name, setName] = useState('');
  const [salary, setSalary] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanType, setLoanType] = useState('Personal Loan');
  const [tenure, setTenure] = useState('5');

  // State for result and history
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('simpleLoanHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const checkEligibility = (e) => {
    e.preventDefault();

    const s = Number(salary);
    const amount = Number(loanAmount);
    const t = Number(tenure);

    // Simple Validation
    if (s <= 0 || amount <= 0) {
      alert("Salary and Loan Amount must be valid positive numbers.");
      return;
    }

    // 1. Determine Multiplier and Interest Rate based on Loan Type
    let multiplier = 10;
    let interestRate = 12;

    if (loanType === 'Home Loan') {
      multiplier = 60;
      interestRate = 8.5;
    } else if (loanType === 'Vehicle Loan') {
      multiplier = 24;
      interestRate = 9.5;
    } else if (loanType === 'Education Loan') {
      multiplier = 36;
      interestRate = 10;
    }

    // 2. Calculate Max Eligible Amount
    const maxEligibleAmount = s * multiplier;

    // 3. Determine Eligibility Status
    let status = '';
    let approvedAmount = 0;
    let message = '';

    if (amount <= maxEligibleAmount) {
      status = 'Eligible';
      approvedAmount = amount;
      message = 'Congratulations! You are fully eligible for this loan.';
    } else if (maxEligibleAmount > 0) {
      status = 'Partially Eligible';
      approvedAmount = maxEligibleAmount;
      message = `Your requested amount exceeds your limit. You are eligible up to ₹${maxEligibleAmount}.`;
    } else {
      status = 'Not Eligible';
      approvedAmount = 0;
      message = 'You are not eligible for this loan.';
    }

    // 4. Calculate EMI
    let emi = 0;
    if (approvedAmount > 0) {
      const P = approvedAmount;
      const R = interestRate / 12 / 100; // Monthly interest rate
      const N = t * 12; // Number of months
      emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
    }

    // Create a result object
    const finalResult = {
      name: name,
      loanType: loanType,
      requestedAmount: amount,
      approvedAmount: approvedAmount,
      interestRate: interestRate,
      tenure: t,
      emi: Math.round(emi),
      status: status,
      message: message
    };

    setResult(finalResult);

    // Save to History (Keep last 5 items)
    const newHistory = [finalResult, ...history].slice(0, 5);
    setHistory(newHistory);
    localStorage.setItem('simpleLoanHistory', JSON.stringify(newHistory));
  };

  const downloadSummary = () => {
    if (!result) return;
    const text = `
    Bank Loan Summary
    -----------------------
    Name: ${result.name}
    Loan Type: ${result.loanType}
    Status: ${result.status}
    Requested Amount: ₹${result.requestedAmount}
    Approved Amount: ₹${result.approvedAmount}
    Interest Rate: ${result.interestRate}%
    Tenure: ${result.tenure} Years
    Monthly EMI: ₹${result.emi}
    Message: ${result.message}
    `;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Loan_Summary_${result.name}.txt`;
    link.click();
  };

  return (
    <div className="container">
      <h1>Bank Loan Eligibility Checker</h1>

      <form onSubmit={checkEligibility}>
        <div className="form-group">
          <label>Applicant Name</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="form-group">
          <label>Monthly Salary (₹)</label>
          <input type="number" required value={salary} onChange={(e) => setSalary(e.target.value)} />
        </div>

        <div className="form-group">
          <label>Loan Amount Requested (₹)</label>
          <input type="number" required value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} />
        </div>

        <div className="form-group">
          <label>Loan Type</label>
          <select value={loanType} onChange={(e) => setLoanType(e.target.value)}>
            <option value="Personal Loan">Personal Loan</option>
            <option value="Home Loan">Home Loan</option>
            <option value="Vehicle Loan">Vehicle Loan</option>
            <option value="Education Loan">Education Loan</option>
          </select>
        </div>

        <div className="form-group">
          <label>Tenure (Years)</label>
          <select value={tenure} onChange={(e) => setTenure(e.target.value)}>
            <option value="1">1 Year</option>
            <option value="2">2 Years</option>
            <option value="3">3 Years</option>
            <option value="5">5 Years</option>
            <option value="10">10 Years</option>
            <option value="15">15 Years</option>
            <option value="20">20 Years</option>
          </select>
        </div>

        <button type="submit">Check Eligibility</button>
      </form>

      {/* Show Result */}
      {result && (
        <div className="result-card">
          <h2>Eligibility Result</h2>
          <p><strong>Name:</strong> {result.name}</p>
          <p>
            <strong>Status:</strong>{' '}
            <span className={result.status === 'Eligible' ? 'status-eligible' : result.status === 'Partially Eligible' ? 'status-partial' : 'status-rejected'}>
              {result.status}
            </span>
          </p>
          <p>
            <strong>Message:</strong>{' '}
            <span className={result.status === 'Eligible' ? 'status-eligible' : result.status === 'Partially Eligible' ? 'status-partial' : 'status-rejected'}>
              {result.message}
            </span>
          </p>
          <p><strong>Approved Amount:</strong> ₹{result.approvedAmount}</p>
          <p><strong>Interest Rate:</strong> {result.interestRate}%</p>
          <p><strong>Tenure:</strong> {result.tenure} Years</p>
          <p><strong>Monthly EMI:</strong> ₹{result.emi}</p>
          <button onClick={downloadSummary} style={{ marginTop: '10px' }}>Download Summary</button>
        </div>
      )}

      {/* Show History */}
      {history.length > 0 && (
        <div className="history">
          <h3>Recent Checks</h3>
          {history.map((item, index) => (
             <div key={index} className="history-item">
               <strong>{item.name}</strong> - ₹{item.requestedAmount} ({item.loanType}) <br/>
               Status: <span className={item.status === 'Eligible' ? 'status-eligible' : item.status === 'Partially Eligible' ? 'status-partial' : 'status-rejected'}>{item.status}</span>
             </div>
          ))}
        </div>
      )}
    </div>
  );
}

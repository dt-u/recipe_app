import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Reports = () => {
    const [reports, setReports] = useState([]);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:5000/api/recipes/reports', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                console.log('Fetched reports:', response.data);
                setReports(response.data);
            } catch (err) {
                console.error('Error fetching reports:', err.response?.data || err.message);
            }
        };

        fetchReports();
    }, []);

    const handleDeleteReport = async (reportId) => {
        if (window.confirm('Are you sure you want to delete this report?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/recipes/reports/${reportId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setReports((prevReports) => prevReports.filter((report) => report.id !== reportId));
                alert('Report deleted successfully.');
            } catch (err) {
                console.error('Error deleting report:', err.response?.data || err.message);
                alert(err.response?.data?.message || 'Failed to delete report. Please try again.');
            }
        }
    };

    return (
        <div className="reports-container">
            <h1 className="reports-title">Reports</h1>
            {reports.length === 0 ? (
                <p className="no-reports">No reports found.</p>
            ) : (
                <div className="reports-grid">
                    {reports.map((report) => (
                        <div key={report.id} className="report-card" style={{ position: 'relative' }}>
                            <FaTrash
                                onClick={() => handleDeleteReport(report.id)}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    color: '#dc3545',
                                    cursor: 'pointer',
                                    fontSize: '18px',
                                }}
                                title="Delete Report"
                            />
                            <h3 className="report-recipe-title">
                                <Link to={`/recipes/${report.recipe_id}`} style={{ textDecoration: 'none', color: '#007bff' }}>
                                    {report.recipe_title}
                                </Link>
                            </h3>
                            <p className="report-reporter">
                                <strong>Reporter:</strong> {report.reporter}
                            </p>
                            <p className="report-reason">
                                <strong>Reason:</strong> {report.reason}
                            </p>
                            <p className="report-date">
                                <strong>Date:</strong> {new Date(report.created_at).toLocaleString()}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Reports;
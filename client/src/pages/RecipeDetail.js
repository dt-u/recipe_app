import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaTrash, FaEdit, FaFlag } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const RecipeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [commentError, setCommentError] = useState('');
    const [commentLoading, setCommentLoading] = useState(true);
    const [commentFetchError, setCommentFetchError] = useState('');
    const { userRole, userId } = useAuth();
    const isLoggedIn = localStorage.getItem('token') !== null;
    const [showReportForm, setShowReportForm] = useState(false);
    const [reportReason, setReportReason] = useState('');
    const [customReason, setCustomReason] = useState('');
    const [reportingCommentId, setReportingCommentId] = useState(null);

    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/recipes/${id}`);
                console.log('Recipe data:', response.data);
                setRecipe(response.data);

                if (isLoggedIn) {
                    try {
                        const favoriteResponse = await axios.get('http://localhost:5000/api/favorites', {
                            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                        });
                        setIsFavorite(favoriteResponse.data.some((fav) => fav.id === parseInt(id)));
                    } catch (favError) {
                        console.error('Error fetching favorites:', favError);
                    }
                }
            } catch (error) {
                console.error('Error fetching recipe:', error.response?.data || error.message);
                setError('Failed to fetch recipe details.');
            } finally {
                setLoading(false);
            }
        };

        fetchRecipe();
    }, [id, isLoggedIn]);

    useEffect(() => {
        const fetchComments = async () => {
            try {
                setCommentLoading(true);
                const response = await fetch(`http://localhost:5000/api/comments/${id}`);
                if (!response.ok) throw new Error('Failed to fetch comments');
                const data = await response.json();
                setComments(data);
            } catch (error) {
                console.error('Error fetching comments:', error);
                setCommentFetchError('Failed to load comments. Please try again later.');
            } finally {
                setCommentLoading(false);
            }
        };

        fetchComments();
    }, [id]);

    useEffect(() => {
        console.log('AuthContext - User ID:', userId);
        console.log('AuthContext - User Role:', userRole);
    }, [userId, userRole]);

    useEffect(() => {
        const scrollToComment = () => {
            if (location.hash && !commentLoading) {
                const elementId = location.hash.replace('#', '');
                const element = document.getElementById(elementId);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                    setTimeout(scrollToComment, 100);
                }
            }
        };

        scrollToComment();

        const handleHashChange = () => {
            scrollToComment();
        };
        window.addEventListener('hashchange', handleHashChange);

        return () => {
            window.removeEventListener('hashchange', handleHashChange);
        };
    }, [location.hash, commentLoading, comments]);

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this recipe?')) {
            try {
                await axios.delete(`http://localhost:5000/api/recipes/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                });
                alert('Recipe deleted successfully!');
                navigate('/recipes');
            } catch (error) {
                console.error('Error deleting recipe:', error.response?.data || error.message);
                alert('Failed to delete recipe.');
            }
        }
    };

    const handleSave = async () => {
        if (!isLoggedIn) return alert('Please log in first!');
        if (isFavoriteLoading) return; // Prevent multiple clicks

        setIsFavoriteLoading(true); // Disable button
        setIsFavorite(true); // Optimistic update

        try {
            const response = await axios.post(
                'http://localhost:5000/api/favorites',
                { recipe_id: id },
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );

            console.log('Add favorite response:', {
                status: response.status,
                data: response.data,
            });

            if (response.status !== 200 && response.status !== 201) {
                throw new Error(`Unexpected response status: ${response.status}`);
            }

            alert('Recipe added to favorites!');
        } catch (error) {
            console.error('Error saving recipe:', {
                message: error.message,
                response: error.response ? {
                    status: error.response.status,
                    data: error.response.data,
                } : null,
            });
            setIsFavorite(false);
            alert(error.response?.data?.message || 'Failed to add recipe to favorites.');
        } finally {
            setIsFavoriteLoading(false); // Re-enable button
        }
    };

    const handleUnsave = async () => {
        if (!isLoggedIn) return alert('Please log in first!');
        if (isFavoriteLoading) return;

        setIsFavoriteLoading(true);
        setIsFavorite(false); // Optimistic update

        try {
            const response = await axios.delete(`http://localhost:5000/api/favorites/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });

            console.log('Remove favorite response:', {
                status: response.status,
                data: response.data,
            });

            if (response.status !== 200) {
                throw new Error(`Unexpected response status: ${response.status}`);
            }

            alert('Recipe removed from favorites!');
        } catch (error) {
            console.error('Error removing recipe from favorites:', {
                message: error.message,
                response: error.response ? {
                    status: error.response.status,
                    data: error.response.data,
                } : null,
            });
            setIsFavorite(true);
            alert(error.response?.data?.message || 'Failed to remove recipe from favorites.');
        } finally {
            setIsFavoriteLoading(false);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!isLoggedIn) {
            setCommentError('Please log in to comment');
            return;
        }
        if (!newComment.trim()) {
            setCommentError('Comment cannot be empty');
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/comments/${id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({ comment: newComment }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error posting comment');
            }

            setNewComment('');
            setCommentError('');

            const refreshResponse = await fetch(`http://localhost:5000/api/comments/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            if (refreshResponse.ok) {
                const updatedComments = await refreshResponse.json();
                setComments(updatedComments);
            } else {
                throw new Error('Failed to refresh comments');
            }
        } catch (error) {
            console.error('Error posting comment:', error);
            setCommentError(error.message || 'Failed to post comment. Please try again.');
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (window.confirm('Are you sure you want to delete this comment?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/comments/${commentId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setComments((prev) => prev.filter((comment) => comment.id !== commentId));
                alert('Comment deleted successfully!');
            } catch (err) {
                console.error('Error deleting comment:', err.response?.data || err.message);
                setError('Failed to delete comment. Please try again.');
            }
        }
    };

    const handleReportComment = async (commentId, reason) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('You must be logged in to report.');
                return;
            }

            await axios.post(
                'http://localhost:5000/api/comments/report',
                { comment_id: commentId, reason },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            alert('Comment report submitted successfully.');
        } catch (err) {
            console.error('Error reporting comment:', err.response?.data || err.message);
            alert(err.response?.data?.message || 'Failed to report comment. Please try again.');
        }
    };

    const handleReportCommentSubmit = async (e, commentId) => {
        e.preventDefault();
        const reasonToSubmit = reportReason === 'Other' ? customReason : reportReason;

        if (!reasonToSubmit) {
            alert('Please select a reason for the report.');
            return;
        }

        await handleReportComment(commentId, reasonToSubmit);
        setShowReportForm(false);
        setReportingCommentId(null);
        setReportReason('');
        setCustomReason('');
    };

    const handleInstructionsChange = (e) => {
        const value = e.target.value;
        const lines = value.split('\n').map((line, index) => `${index + 1}. ${line.trim()}`);
        setRecipe((prev) => ({
            ...prev,
            instructions: lines.join('\n'),
        }));
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();
        const reasonToSubmit = reportReason === 'Other' ? customReason : reportReason;

        if (!reasonToSubmit) {
            alert('Please select a reason for the report.');
            return;
        }

        console.log('Submitting report:', { recipe_id: id, reason: reasonToSubmit });

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('You must be logged in to report.');
                return;
            }

            await axios.post(
                'http://localhost:5000/api/recipes/report',
                {
                    recipe_id: id,
                    reason: reasonToSubmit,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            alert('Report submitted successfully.');
            setShowReportForm(false);
            setReportReason('');
            setCustomReason('');
        } catch (err) {
            console.error('Error submitting report:', err.response?.data || err.message);
            alert(err.response?.data?.message || 'Failed to submit report. Please try again.');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!recipe) return <div>Recipe not found</div>;

    console.log('User ID:', userId, 'Type:', typeof userId);
    console.log('Recipe User ID:', recipe.user_id, 'Type:', typeof recipe.user_id);
    console.log('User Role:', userRole);
    console.log('Is Creator:', parseInt(userId) === parseInt(recipe.user_id));
    console.log('Is Creator (loose ==):', userId === recipe.user_id);
    console.log('Is Creator (strict ===):', userId === recipe.user_id);
    console.log('Is Admin:', userRole === 'admin');

    const isCreator = parseInt(userId) === parseInt(recipe.user_id);

    return (
        <div
            className="recipe-detail"
            style={{
                maxWidth: '700px',
                margin: '0 auto',
                padding: '20px',
                textAlign: 'center',
                backgroundColor: '#f9f9f9',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                fontFamily: 'Arial, sans-serif',
                position: 'relative',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    marginBottom: '20px',
                    flexWrap: 'wrap',
                }}
            >
                {isLoggedIn && userRole !== 'admin' && (
                    <div
                        onClick={isFavorite ? handleUnsave : handleSave}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '10px 20px',
                            backgroundColor: isFavoriteLoading ? '#ccc' : '#ff4757',
                            borderRadius: '30px',
                            cursor: isFavoriteLoading ? 'not-allowed' : 'pointer',
                            transition: 'background-color 0.3s, transform 0.2s',
                            boxShadow: '0 3px 10px rgba(0, 0, 0, 0.2)',
                            userSelect: 'none',
                            opacity: isFavoriteLoading ? 0.6 : 1,
                        }}
                        onMouseEnter={(e) => {
                            if (!isFavoriteLoading) e.currentTarget.style.backgroundColor = '#e84118';
                        }}
                        onMouseLeave={(e) => {
                            if (!isFavoriteLoading) e.currentTarget.style.backgroundColor = '#ff4757';
                        }}
                    >
                        {isFavorite ? <FaHeart color="white" size={20} /> : <FaRegHeart color="white" size={24} />}
                        <span style={{ marginLeft: '8px', fontSize: '16px', color: 'white' }}>
                            {isFavorite ? 'Saved to Favorites' : 'Add to Favorites'}
                        </span>
                    </div>
                )}

                {isCreator && (
                    <button
                        onClick={() => navigate(`/edit/${id}`)}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '10px 15px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '30px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            transition: 'background-color 0.3s',
                            boxShadow: '0 3px 10px rgba(0, 0, 0, 0.2)',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#0056b3')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#007bff')}
                    >
                        <FaEdit style={{ marginRight: '5px', fontSize: '16px' }} /> Edit Recipe
                    </button>
                )}

                {(userRole === 'admin' || isCreator) && (
                    <button
                        onClick={handleDelete}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '10px 15px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '30px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            transition: 'background-color 0.3s',
                            boxShadow: '0 3px 10px rgba(0, 0, 0, 0.2)',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#a71d2a')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#dc3545')}
                    >
                        <FaTrash style={{ marginRight: '5px', fontSize: '16px' }} /> Delete Recipe
                    </button>
                )}

                {isLoggedIn && userRole !== 'admin' && !isCreator && (
                    <div
                        style={{
                            position: 'relative',
                            display: 'inline-block',
                        }}
                    >
                        <button
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '10px 15px',
                                backgroundColor: '#ff4d4f',
                                color: 'white',
                                border: 'none',
                                borderRadius: '30px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 'bold',
                                transition: 'background-color 0.3s, transform 0.2s',
                                boxShadow: '0 3px 10px rgba(0, 0, 0, 0.2)',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#e84118')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ff4d4f')}
                            onClick={() => {
                                setShowReportForm(true);
                                setReportingCommentId(null);
                            }}
                        >
                            <FaFlag style={{ marginRight: '8px', fontSize: '16px' }} />
                            Report
                        </button>
                        {showReportForm && !reportingCommentId && (
                            <form
                                onSubmit={handleReportSubmit}
                                style={{
                                    position: 'absolute',
                                    top: '100%',
                                    left: '50%',
                                    width: '300px',
                                    backgroundColor: '#fff',
                                    border: '1px solid #ddd',
                                    borderRadius: '12px',
                                    padding: '20px',
                                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)',
                                    zIndex: 1000,
                                    marginTop: '10px',
                                    opacity: showReportForm ? 1 : 0,
                                    transition: 'opacity 0.2s ease, transform 0.2s ease',
                                    transform: showReportForm ? 'translateX(-50%) scale(1)' : 'translateX(-50%) scale(0.95)',
                                }}
                            >
                                <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333', marginBottom: '15px', textAlign: 'center' }}>
                                    Report Recipe
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                        <input
                                            type="radio"
                                            name="reason"
                                            value="Inappropriate content"
                                            checked={reportReason === 'Inappropriate content'}
                                            onChange={(e) => setReportReason(e.target.value)}
                                            style={{ margin: 0 }}
                                        />
                                        Inappropriate content
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                        <input
                                            type="radio"
                                            name="reason"
                                            value="Spam"
                                            checked={reportReason === 'Spam'}
                                            onChange={(e) => setReportReason(e.target.value)}
                                            style={{ margin: 0 }}
                                        />
                                        Spam
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                        <input
                                            type="radio"
                                            name="reason"
                                            value="Copyright infringement"
                                            checked={reportReason === 'Copyright infringement'}
                                            onChange={(e) => setReportReason(e.target.value)}
                                            style={{ margin: 0 }}
                                        />
                                        Copyright infringement
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                        <input
                                            type="radio"
                                            name="reason"
                                            value="Other"
                                            checked={reportReason === 'Other'}
                                            onChange={(e) => setReportReason(e.target.value)}
                                            style={{ margin: 0 }}
                                        />
                                        Other
                                    </label>
                                    {reportReason === 'Other' && (
                                        <div style={{ marginTop: '10px' }}>
                                            <input
                                                type="text"
                                                placeholder="Enter your reason (max 60 characters)"
                                                value={customReason}
                                                onChange={(e) => setCustomReason(e.target.value)}
                                                maxLength={60}
                                                style={{
                                                    width: '100%',
                                                    padding: '8px',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '8px',
                                                    fontSize: '14px',
                                                    color: '#555',
                                                    outline: 'none',
                                                    transition: 'border-color 0.2s ease',
                                                }}
                                                onFocus={(e) => (e.target.style.borderColor = '#007bff')}
                                                onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                                            />
                                            <p style={{ fontSize: '12px', color: '#777', marginTop: '5px', marginBottom: '0px' }}>
                                                {60 - customReason.length} characters remaining
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                    <button
                                        type="submit"
                                        style={{
                                            flex: 1,
                                            padding: '10px',
                                            backgroundColor: '#007bff',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontSize: '14px',
                                            fontWeight: 'bold',
                                            transition: 'background-color 0.3s',
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#0056b3')}
                                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#007bff')}
                                    >
                                        Submit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowReportForm(false);
                                            setReportReason('');
                                            setCustomReason('');
                                        }}
                                        style={{
                                            flex: 1,
                                            padding: '10px',
                                            backgroundColor: '#6c757d',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontSize: '14px',
                                            fontWeight: 'bold',
                                            transition: 'background-color 0.3s',
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#5a6268')}
                                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#6c757d')}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </div>

            <h1 className="recipe-title" style={{ fontSize: '26px', fontWeight: 'bold', marginBottom: '5px', color: '#333' }}>
                {recipe.title}
            </h1>
            <p className="recipe-author" style={{ fontSize: '18px', fontStyle: 'italic', color: '#777' }}>
                By: {recipe.username || `User ${recipe.user_id}`}
            </p>

            <div
                style={{
                    marginBottom: '20px',
                    fontSize: '16px',
                    fontStyle: 'italic',
                    color: '#555',
                }}
            >
                Tag: {recipe.tag_name || 'No Tag'}
            </div>

            {recipe.image_url && (
                <div
                    style={{
                        maxWidth: '100%',
                        width: '100%',
                        height: '300px',
                        marginBottom: '20px',
                        overflow: 'hidden',
                        borderRadius: '12px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    }}
                >
                    <img
                        src={
                            recipe.image_url.startsWith('http')
                                ? recipe.image_url
                                : `http://localhost:5000/uploads/${recipe.image_url}`
                        }
                        alt={recipe.title}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                        }}
                        onError={(e) => {
                            console.error('Image load error:', recipe.image_url);
                            e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                        }}
                    />
                </div>
            )}

            <section
                style={{
                    marginBottom: '30px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                    textAlign: 'left',
                }}
            >
                <h2
                    style={{
                        fontSize: '22px',
                        fontWeight: 'bold',
                        color: '#333',
                        marginBottom: '15px',
                        textAlign: 'center',
                    }}
                >
                    Ingredients
                </h2>
                <ul style={{ listStyleType: 'disc', paddingLeft: '20px', lineHeight: '1.6' }}>
                    {recipe.ingredients.split(',').map((ingredient, index) => (
                        <li key={index} style={{ marginBottom: '10px', color: '#555' }}>
                            {ingredient.trim()}
                        </li>
                    ))}
                </ul>
            </section>

            <section
                style={{
                    marginBottom: '30px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                    textAlign: 'left',
                }}
            >
                <h2
                    style={{
                        fontSize: '22px',
                        fontWeight: 'bold',
                        color: '#333',
                        marginBottom: '15px',
                        textAlign: 'center',
                    }}
                >
                    Instructions
                </h2>
                <div style={{ lineHeight: '1.6', color: '#555' }}>
                    {recipe.instructions.split('\n').map((step, index) => (
                        <p key={index} style={{ marginBottom: '10px' }}>
                            {step}
                        </p>
                    ))}
                </div>
            </section>

            <section className="comments-section" style={{ marginTop: '40px', textAlign: 'left', padding: '0 20px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', textAlign: 'center', color: '#333', marginBottom: '20px' }}>
                    Comments
                </h2>

                <div style={{ marginBottom: '30px' }}>
                    <form onSubmit={handleCommentSubmit}>
                        <textarea
                            style={{
                                width: '100%',
                                minHeight: '100px',
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '8px',
                                fontSize: '16px',
                                color: '#555',
                                marginBottom: '10px',
                                resize: 'vertical',
                            }}
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Write your comment..."
                        />
                        {commentError && (
                            <p style={{ color: '#ff4757', fontSize: '14px', marginBottom: '10px' }}>{commentError}</p>
                        )}
                        <button
                            type="submit"
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#ff4757',
                                color: 'white',
                                border: 'none',
                                borderRadius: '30px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                transition: 'background-color 0.3s',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#e84118')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ff4757')}
                        >
                            Post Comment
                        </button>
                    </form>
                </div>

                {commentLoading ? (
                    <p style={{ color: '#777', textAlign: 'center' }}>Loading comments...</p>
                ) : commentFetchError ? (
                    <p style={{ color: '#ff4757', textAlign: 'center' }}>{commentFetchError}</p>
                ) : (
                    <div>
                        {Array.isArray(comments) && comments.length > 0 ? (
                            comments.map((comment) => (
                                <div
                                    id={`comment-${comment.id}`}
                                    className="comment-container"
                                    key={comment.id}
                                    style={{ position: 'relative', marginBottom: '30px' }}
                                >
                                    <div className="comment-content">
                                        <p style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>
                                            {comment.username}
                                        </p>
                                        <p style={{ fontSize: '14px', color: '#777', marginBottom: '5px' }}>
                                            {new Date(comment.created_at).toLocaleString()}
                                        </p>
                                        <p style={{ color: '#555', lineHeight: '1.5' }}>{comment.comment}</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                                        {isLoggedIn && userRole === 'admin' && (
                                            <FaTrash
                                                onClick={() => handleDeleteComment(comment.id)}
                                                className="comment-delete"
                                                title="Delete Comment"
                                                style={{ cursor: 'pointer', color: '#dc3545' }}
                                            />
                                        )}
                                        {isLoggedIn && userRole !== 'admin' && parseInt(userId) !== parseInt(comment.user_id) && (
                                            <div style={{ position: 'relative' }}>
                                                {showReportForm && reportingCommentId === comment.id && (
                                                    <form
                                                        onSubmit={(e) => handleReportCommentSubmit(e, comment.id)}
                                                        style={{
                                                            position: 'absolute',
                                                            top: '100%',
                                                            left: '50%',
                                                            width: window.innerWidth <= 768 ? '280px' : '300px',
                                                            backgroundColor: '#fff',
                                                            border: '1px solid #ddd',
                                                            borderRadius: '12px',
                                                            padding: '20px',
                                                            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)',
                                                            zIndex: 1000,
                                                            marginTop: '5px',
                                                            opacity: showReportForm ? 1 : 0,
                                                            transition: 'opacity 0.2s ease, transform 0.2s ease',
                                                            transform: showReportForm ? 'translateX(-50%) scale(1)' : 'translateX(-50%) scale(0.95)',
                                                        }}
                                                    >
                                                        <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333', marginBottom: '15px', textAlign: 'center' }}>
                                                            Report Comment
                                                        </h4>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                                                <input
                                                                    type="radio"
                                                                    name="reason"
                                                                    value="Inappropriate content"
                                                                    checked={reportReason === 'Inappropriate content'}
                                                                    onChange={(e) => setReportReason(e.target.value)}
                                                                    style={{ margin: 0 }}
                                                                />
                                                                Inappropriate content
                                                            </label>
                                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                                                <input
                                                                    type="radio"
                                                                    name="reason"
                                                                    value="Spam"
                                                                    checked={reportReason === 'Spam'}
                                                                    onChange={(e) => setReportReason(e.target.value)}
                                                                    style={{ margin: 0 }}
                                                                />
                                                                Spam
                                                            </label>
                                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                                                <input
                                                                    type="radio"
                                                                    name="reason"
                                                                    value="Copyright infringement"
                                                                    checked={reportReason === 'Copyright infringement'}
                                                                    onChange={(e) => setReportReason(e.target.value)}
                                                                    style={{ margin: 0 }}
                                                                />
                                                                Copyright infringement
                                                            </label>
                                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#555' }}>
                                                                <input
                                                                    type="radio"
                                                                    name="reason"
                                                                    value="Other"
                                                                    checked={reportReason === 'Other'}
                                                                    onChange={(e) => setReportReason(e.target.value)}
                                                                    style={{ margin: 0 }}
                                                                />
                                                                Other
                                                            </label>
                                                            {reportReason === 'Other' && (
                                                                <div style={{ marginTop: '10px' }}>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Enter your reason (max 60 characters)"
                                                                        value={customReason}
                                                                        onChange={(e) => setCustomReason(e.target.value)}
                                                                        maxLength={60}
                                                                        style={{
                                                                            width: '100%',
                                                                            padding: '8px',
                                                                            border: '1px solid #ddd',
                                                                            borderRadius: '8px',
                                                                            fontSize: '14px',
                                                                            color: '#555',
                                                                            outline: 'none',
                                                                            transition: 'border-color 0.2s ease',
                                                                        }}
                                                                        onFocus={(e) => (e.target.style.borderColor = '#007bff')}
                                                                        onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                                                                    />
                                                                    <p style={{ fontSize: '12px', color: '#777', marginTop: '5px', marginBottom: '0px' }}>
                                                                        {60 - customReason.length} characters remaining
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                                            <button
                                                                type="submit"
                                                                style={{
                                                                    flex: 1,
                                                                    padding: '10px',
                                                                    backgroundColor: '#007bff',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '8px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '14px',
                                                                    fontWeight: 'bold',
                                                                    transition: 'background-color 0.3s',
                                                                }}
                                                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#0056b3')}
                                                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#007bff')}
                                                            >
                                                                Submit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setShowReportForm(false);
                                                                    setReportingCommentId(null);
                                                                    setReportReason('');
                                                                    setCustomReason('');
                                                                }}
                                                                style={{
                                                                    flex: 1,
                                                                    padding: '10px',
                                                                    backgroundColor: '#6c757d',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '8px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '14px',
                                                                    fontWeight: 'bold',
                                                                    transition: 'background-color 0.3s',
                                                                }}
                                                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#5a6268')}
                                                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#6c757d')}
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </form>
                                                )}
                                            </div>
                                        )}
                                        {/* Nút Report Comment */}
                                        {isLoggedIn && userRole !== 'admin' && parseInt(userId) !== parseInt(comment.user_id) && (
                                            <FaFlag
                                                onClick={() => {
                                                    setShowReportForm(true);
                                                    setReportingCommentId(comment.id);
                                                    setReportReason('');
                                                    setCustomReason('');
                                                }}
                                                style={{
                                                    cursor: 'pointer',
                                                    color: '#ff4d4f',
                                                    fontSize: '16px',
                                                    transition: 'color 0.2s ease',
                                                }}
                                                title="Report Comment"
                                            />
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: '#777', textAlign: 'center' }}>
                                {Array.isArray(comments) ? 'No comments yet. Be the first to comment!' : 'Failed to load comments.'}
                            </p>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};

export default RecipeDetail;
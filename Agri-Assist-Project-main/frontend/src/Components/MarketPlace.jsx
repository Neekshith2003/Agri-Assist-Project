import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Row, Col, Card, Spinner, Button } from 'react-bootstrap';
import PostItemModal from './PostItemModal';
import { toast } from 'react-toastify';

function MarketPlace() {
    const [user_info] = useState(JSON.parse(localStorage.getItem("user")));
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch items on component mount
    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            setLoading(true);
            setError(null);
            console.log("Fetching items from API...");
            
            const response = await axios.get("http://localhost:5001/api/getitem", {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            console.log("API Response:", response.data);

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.response || [];

            // Check if data is valid
            if (!Array.isArray(data)) {
                console.error("Invalid data format received:", data);
                setError("Error loading items. Invalid data format.");
                return;
            }

            const itemsList = data
                .filter(item => item && item.status === true)
                .map(item => {
                    const createdDate = new Date(item.createdAt);
                    const createdAt = `${createdDate.getDate()}/${createdDate.getMonth() + 1}/${createdDate.getFullYear()} ${createdDate.getHours()}:${createdDate.getMinutes().toString().padStart(2, '0')}`;

                    // Image URL - fallback to placeholder if the image is unavailable
                    const imageUrl =
                        item.itemPictures && item.itemPictures[0]
                            ? item.itemPictures[0].url
                            : 'https://via.placeholder.com/150';

                    return (
                        <Col key={item._id} md={3} style={{ marginTop: "2%", paddingRight: '40px' }}>
                            <Card
                                bsPrefix="item-card"
                                style={{
                                    height: '100%',
                                    boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                                }}
                            >
                                <Card.Img
                                    variant="top"
                                    src={imageUrl}
                                    style={{ height: '200px', objectFit: 'cover' }}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/150';
                                    }}
                                />
                                <Card.Body bsPrefix="card-body">
                                    <Card.Text style={textStyle}>
                                        <strong>Item:</strong> {item.name}
                                    </Card.Text>
                                    <Card.Text style={textStyle}>
                                        <strong>Item Type:</strong>{' '}
                                        {item.yieldType ? item.yieldType.charAt(0).toUpperCase() + item.yieldType.slice(1) : ''}
                                    </Card.Text>
                                    <Card.Text style={textStyle}>
                                        <strong>Price:</strong> ₹{item.price}/{item.unit}
                                    </Card.Text>
                                    <Card.Text style={textStyle}>
                                        <strong>Available Quantity:</strong> {item.availableStock} {item.unit}
                                    </Card.Text>
                                    <Card.Text style={textStyle}>
                                        <strong>Created at:</strong> {createdAt}
                                    </Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                    );
                });

            setItems(itemsList);
        } catch (err) {
            console.error("Error fetching items:", {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status
            });
            setError(err.response?.data?.error || "Failed to load items. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const textStyle = {
        fontFamily: "'Noto Sans JP', sans-serif",
        fontSize: "1.1rem",
        color: "#2C3E50",
        marginBottom: "10px"
    };

    return (
        <div>
            <div>
                <h2
                    style={{
                        fontFamily: "'Noto Sans JP', sans-serif",
                        backgroundColor: "#fff",
                        color: "#000",
                        padding: "20px"
                    }}
                >
                    Welcome {user_info?.firstname || 'User'} 👋!
                </h2>
            </div>
            <div style={{ backgroundColor: "#71C9CE", padding: "20px 0" }}>
                <Container fluid>
                    <h2 style={{ textAlign: "center", color: "#fff", marginBottom: "20px" }}>
                        Agricultural Products
                    </h2>
                    <div className="title-border"></div>
                    {loading ? (
                        <div className="text-center">
                            <Spinner animation="border" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </Spinner>
                        </div>
                    ) : error ? (
                        <div className="text-center text-danger">
                            <p>{error}</p>
                            <Button variant="primary" onClick={fetchItems}>
                                Retry
                            </Button>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="text-center">No items available</div>
                    ) : (
                        <Row>{items}</Row>
                    )}
                </Container>
            </div>
            <PostItemModal onItemPosted={fetchItems} />
        </div>
    );
}

export default MarketPlace;

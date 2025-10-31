import React, { useState, useEffect } from 'react';
import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import { Typography } from '@mui/material';
import "@fontsource/open-sans";
import { IconButton } from '@mui/material';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import axios from 'axios';
import { Card } from "react-bootstrap";
import { Form } from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import lodash from 'lodash';
import 'react-toastify/dist/ReactToastify.css';
import Spinner from 'react-bootstrap/Spinner';

function Feed() {
    const [name, setName] = useState("");
    const [orderQuantity, setOrderQuantity] = useState("");
    const [state, setState] = useState("");
    const [city, setCity] = useState("");
    const [orderPin, setOrderPin] = useState("");
    const [show, setShow] = useState(false);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [user, setUser] = useState(localStorage.getItem("user"));
    const [_id, setId] = useState(localStorage.getItem("_id"));
    const [itemType, setItemType] = useState("");
    const [itemName, setItemName] = useState("");
    const [price, setPrice] = useState("");
    const [quantity, setQuantity] = useState("");
    const [imageList, setImageList] = useState([]);
    const [item, setItem] = useState("");
    const [order, setOrder] = useState(false);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    // Check token validity
    useEffect(() => {
        const checkToken = () => {
            const currentToken = localStorage.getItem("token");
            const currentUser = localStorage.getItem("user");
            if (!currentToken || !currentUser) {
                toast.error('Please login first!', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                return false;
            }
            setToken(currentToken);
            setUser(currentUser);
            return true;
        };
        checkToken();
    }, []);

    function handleOrder() {
        setOrder(true);
    }
    function handleDelete(e) {
        let dataMap = {
            id: e.target.id
        }
        axios(
            {
                url: "http://localhost:5001/deleteitem",
                method: 'POST',
                data: dataMap,
                headers: {
                    Authorization: token ? `Bearer ${token}` : "",
                }
            }
        )
            .then((response) => {
                console.log(response);
                toast.success('Wohoo 🤩! Item deleted Successfully.', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                // Refresh the items list after deletion
                fetchItems();
            })
            .catch((err) => {
                console.log(err);
                toast.error('Something went wrong😞', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
            })
    }
    const fetchItems = async () => {
        try {
            const response = await axios({
                url: "http://localhost:5001/api/getitem",
                method: "GET",
                headers: {
                    Authorization: token ? `Bearer ${token}` : "",
                }
            });
            console.log("getitem responses", response.data.response);
            let data = response.data.response;
            if (!data || !Array.isArray(data)) {
                console.error("Invalid data received:", data);
                toast.error('Error: Invalid data received from server', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                return;
            }
            let itemsList = [];
            data.reverse().map((item) => {
                let created_date = new Date(item.createdAt);
                let user_id = item.createdBy;
                let item_id = item._id;
                let createdAt =
                    created_date.getDate() +
                    "/" +
                    created_date.getMonth() +
                    "/" +
                    created_date.getFullYear() +
                    " " +
                    created_date.getHours() +
                    ":" +
                    created_date.getMinutes();

                // Get image URL from Cloudinary
                const imageUrl = item.itemPictures && item.itemPictures[0] 
                    ? item.itemPictures[0].url 
                    : 'https://via.placeholder.com/150';

                itemsList.push(
                    user === 'farmer' ?
                        <Col key={item._id} style={{ marginTop: "2%", paddingRight: '40px', paddingBottom: "30px" }} md={3}>
                            <Card style={{ backgroundColor: "#99F3BD", borderRadius: "25px" }} bsPrefix="item-card">
                                <Card.Img style={{ borderRadius: "25px", width: "100%", height: "100%" }}
                                    variant="top"
                                    src={imageUrl}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/150';
                                    }}
                                />
                                <Card.Body bsPrefix="card-body" style={{ alignItems: "center" }}>
                                    <Card.Title
                                        style={{
                                            fontFamily: "'Noto Sans JP', sans-serif",
                                            fontWeight: "1.35rem",
                                            color: "blue",
                                            textAlign: "center"
                                        }}
                                    >
                                        Item: {item.name}
                                    </Card.Title>
                                    <Card.Text style={{ textAlign: "center" }}>
                                        Item Type: {item.yieldType}
                                    </Card.Text>
                                    <Card.Text style={{ textAlign: "center" }}>
                                        Price: {item.price}
                                    </Card.Text>
                                    <Card.Text style={{ textAlign: "center" }}>
                                        Available Quantity: {item.availableStock}
                                    </Card.Text>
                                    <Card.Text
                                        style={{
                                            fontFamily: "'Noto Sans JP', sans-serif",
                                            fontSize: "1rem",
                                            textAlign: "center"
                                        }}
                                    >
                                        Created at: {createdAt}
                                    </Card.Text>
                                    {_id === user_id ?
                                        <Button variant="danger" id={item_id} onClick={handleDelete}>Delete Item</Button>
                                        : ""
                                    }
                                </Card.Body>
                            </Card>
                        </Col>
                        :
                        <Col key={item._id} style={{ marginTop: "2%", paddingRight: '40px', paddingBottom: "30px" }} md={3}>
                            <Card style={{ backgroundColor: "#99F3BD", borderRadius: "25px" }} bsPrefix="item-card">
                                <Card.Img style={{ borderRadius: "25px", width: "100%", height: "100%" }}
                                    variant="top"
                                    src={imageUrl}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/150';
                                    }}
                                />
                                <Card.Body bsPrefix="card-body" style={{ alignItems: "center" }}>
                                    <Card.Title
                                        style={{
                                            fontFamily: "'Noto Sans JP', sans-serif",
                                            fontWeight: "1.35rem",
                                            color: "blue",
                                            textAlign: "center"
                                        }}
                                    >
                                        Item: {item.name}
                                    </Card.Title>
                                    <Card.Text style={{ textAlign: "center" }}>
                                        Item Type: {item.yieldType}
                                    </Card.Text>
                                    <Card.Text style={{ textAlign: "center" }}>
                                        Price: {item.price}
                                    </Card.Text>
                                    <Card.Text style={{ textAlign: "center" }}>
                                        Available Quantity: {item.availableStock}
                                    </Card.Text>
                                    <Card.Text
                                        style={{
                                            fontFamily: "'Noto Sans JP', sans-serif",
                                            fontSize: "1rem",
                                            textAlign: "center"
                                        }}
                                    >
                                        Created at: {createdAt}
                                    </Card.Text>
                                    <Button onClick={handleOrder} style={{ backgroundColor: "#32FF6A", borderColor: "black" }}>Add to cart</Button>
                                </Card.Body>
                            </Card>
                        </Col>
                );
            });
            setItems(itemsList);
        } catch (err) {
            console.log("Error fetching items:", err);
            toast.error('Error loading items. Please try again.', {
                position: toast.POSITION.BOTTOM_RIGHT
            });
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const handleOrderClose = () => {
        setOrder(false);
        if (name && city && orderPin && state && city) {
            toast.success('Wohoo 🤩! your order has been placed Successfully.', {
                position: toast.POSITION.BOTTOM_RIGHT
            });
        }
        else {
            toast.error('Something went wrong😞', {
                position: toast.POSITION.BOTTOM_RIGHT
            });
        }

    }
    const handleShow = () => setShow(true);
    const handleClose = async () => {
        setShow(false);
        
        // Check token validity
        const currentToken = localStorage.getItem("token");
        const currentUser = localStorage.getItem("user");
        if (!currentToken || !currentUser) {
            toast.error('Please login first!', {
                position: toast.POSITION.BOTTOM_RIGHT
            });
            return;
        }

        // Validate yield type
        const validYieldTypes = ['veg', 'fruit', 'grain', 'other'];
        if (!validYieldTypes.includes(itemType)) {
            toast.error('Please select a valid yield type (Vegetable, Fruit, Grain, or Other)', {
                position: toast.POSITION.BOTTOM_RIGHT
            });
            return;
        }

        if (itemType && itemName && price && quantity) {
            setLoading(true);
            const info = new FormData();
            info.append("name", itemName);
            info.append("yieldType", itemType);
            info.append("price", price);
            info.append("availableStock", quantity);
            info.append("unit", "KG");
            info.append("description", "Fresh produce");
            
            // Add images to form data
            if (imageList.length > 0) {
                imageList.forEach((file) => {
                    info.append("itemPictures", file);
                });
            } else {
                toast.error('Please select at least one image', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                setLoading(false);
                return;
            }
            
            try {
                const response = await axios({
                    url: "http://localhost:5001/api/postitem",
                    method: "POST",
                    data: info,
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${currentToken}`
                    },
                    onUploadProgress: (ProgressEvent) => {
                        console.log(
                            "Upload progress: " +
                            Math.round((ProgressEvent.loaded / ProgressEvent.total) * 100) +
                            "%"
                        );
                    },
                });
                
                console.log("Post item response:", response);
                
                // Clear form fields
                setItemType("");
                setItemName("");
                setPrice("");
                setQuantity("");
                setImageList([]);
                
                // Show success message
                toast.success('Wohoo 🤩! Item listed successfully.', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                
                // Refresh the items list
                await fetchItems();
            } catch (err) {
                console.error("Error posting item:", err);
                if (err.response?.status === 401) {
                    // Don't clear the user state, just show the error
                    toast.error('Your session has expired. Please login again!', {
                        position: toast.POSITION.BOTTOM_RIGHT
                    });
                    // Redirect to login page
                    window.location.href = '/login';
                } else {
                    const errorMessage = err.response?.data?.error || 'Oops 😞! Check internet connection or try again later';
                    toast.error(errorMessage, {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                }
            } finally {
                setLoading(false);
            }
        } else {
            toast.warning('Please fill in all required fields 🙄', {
                position: toast.POSITION.BOTTOM_RIGHT
            });
        }
    };
    function handleImage(e) {
        const files = Array.from(e.target.files);
        setImageList(files);
    }
    return (
        <>
            <Modal backdrop='static' show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Item Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Container>
                        <Form>
                            <Form.Group >
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label >Yield Type:</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control 
                                            as="select" 
                                            value={itemType} 
                                            onChange={(e) => { setItemType(e.target.value) }}
                                        >
                                            <option value="">Choose...</option>
                                            <option value="veg">Vegetable</option>
                                            <option value="fruit">Fruit</option>
                                            <option value="grain">Grain</option>
                                            <option value="other">Other</option>
                                        </Form.Control>
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label>Yield Name:</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control 
                                            value={itemName} 
                                            onChange={(e) => { setItemName(e.target.value) }} 
                                            type="text"
                                        />
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label>Price:</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control 
                                            value={price} 
                                            onChange={(e) => { setPrice(e.target.value) }} 
                                            type='Number'
                                        />
                                    </Col>
                                    <Col md={1}>
                                        <small>/KG</small>
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label>Available Stock:</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control 
                                            value={quantity} 
                                            onChange={(e) => { setQuantity(e.target.value) }} 
                                            type='Number'
                                        />
                                    </Col>
                                    <Col md={1}>
                                        <small>KGs</small>
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row>
                                    <Col md={4}>
                                        <Form.Label>Item Images</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control 
                                            type='file' 
                                            onChange={handleImage}
                                            multiple 
                                        />
                                    </Col>
                                </Row>
                            </Form.Group>
                        </Form>
                    </Container>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={handleClose} disabled={loading}>
                        {loading ? (
                            <>
                                <Spinner
                                    as="span"
                                    animation="border"
                                    size="sm"
                                    role="status"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">Loading...</span>
                            </>
                        ) : (
                            "Post Item"
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
            <Container fluid>
                <Row>
                    {items}
                    {user === 'farmer' && (
                        <Box sx={{ borderRadius: "25px", paddingTop: "50px", bgcolor: '#D2F6C5', m: 3, border: 4, width: '15rem', height: '20rem', borderColor: "black" }}>
                            <IconButton onClick={handleShow} sx={{ marginLeft: "30px", borderRadius: "0px", backgroundColor: "transparent" }}>
                                <AddIcon sx={{ marginLeft: "10px", marginTop: "40px", marginBottom: "10px", border: 4, textAlign: "center", fontSize: "100px", borderColor: "black", borderStyle: "dashed", borderRadius: "25px" }} />
                            </IconButton>
                            <Typography sx={{ textAlign: "center", fontFamily: "Open Sans", fontWeight: "Bold" }}>
                                Add New Item
                            </Typography>
                        </Box>
                    )}
                </Row>
            </Container>


            <Modal backdrop='static' show={order} onHide={handleOrderClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Order Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Container>
                        <Form>
                            <Form.Group >
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label >Enter Name:</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control type="text" value={name} onChange={(e) => { setName(e.target.value) }} ></Form.Control>
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label>Required Quantity</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control value={orderQuantity} onChange={(e) => { setOrderQuantity(e.target.value) }} type="text"></Form.Control>
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label>Pin Code</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control value={orderPin} onChange={(e) => { setOrderPin(e.target.value) }} type='Number'></Form.Control>
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label>City:</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control value={city} onChange={(e) => { setCity(e.target.value) }} type='text'></Form.Control>
                                    </Col>
                                </Row>
                            </Form.Group>
                            <Form.Group>
                                <Row style={{ paddingBottom: '30px' }}>
                                    <Col md={4}>
                                        <Form.Label>State:</Form.Label>
                                    </Col>
                                    <Col>
                                        <Form.Control value={state} onChange={(e) => { setState(e.target.value) }} type='text'></Form.Control>
                                    </Col>
                                </Row>
                            </Form.Group>
                        </Form>
                    </Container>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={handleOrderClose}>
                        Place Order
                    </Button>
                </Modal.Footer>
            </Modal>
            <ToastContainer />
        </>
    );
}
export default Feed;

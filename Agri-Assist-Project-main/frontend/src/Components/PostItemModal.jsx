//MUI SNACKBAR//react-toastify
import React, { useState, useEffect } from "react";
import axios from "axios";
// import { Button, Modal, Form, Spinner } from "react-bootstrap";
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import lodash from 'lodash';
import Spinner from "react-bootstrap/Spinner";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function PostItemModal({ onItemPosted }) {
    const [show, setShow] = useState(false);
    const [loading, setloading] = useState(false);
    const [name, setName] = useState("");
    const [yieldType, setYieldType] = useState("");
    const [price, setPrice] = useState("");
    const [unit, setUnit] = useState("KG");
    const [availableStock, setAvailableStock] = useState("");
    const [description, setDescription] = useState("");
    const [itemimage, setitemimage] = useState([]);

    // Debug mount/unmount
    useEffect(() => {
        console.log("PostItemModal component mounted");
        return () => console.log("PostItemModal component unmounted");
    }, []);

    // Debug form state changes
    useEffect(() => {
        console.log("Form state updated:", {
            name,
            yieldType,
            price,
            unit,
            availableStock,
            description,
            imageCount: itemimage.length
        });
    }, [name, yieldType, price, unit, availableStock, description, itemimage]);

    const handleShow = () => setShow(true);
    const handleClose = () => {
        setShow(false);
        // Reset form when closing
        setName("");
        setYieldType("");
        setPrice("");
        setAvailableStock("");
        setDescription("");
        setitemimage([]);
    };

    const handleSubmit = async () => {
        console.log("Attempting to submit form...");
        
        if (!name || !yieldType || !price || !availableStock || !description || itemimage.length === 0) {
            console.log("Form validation failed:", {
                name: !!name,
                yieldType: !!yieldType,
                price: !!price,
                availableStock: !!availableStock,
                description: !!description,
                hasImages: itemimage.length > 0
            });
            toast.error('Please fill in all required fields 🙄', {
                position: toast.POSITION.BOTTOM_RIGHT
            });
            return;
        }

        setloading(true);
        const info = new FormData();
        info.append("name", name);
        info.append("yieldType", yieldType);
        info.append("price", price);
        info.append("unit", unit);
        info.append("availableStock", availableStock);
        info.append("description", description);
        
        // Append each image file
        itemimage.forEach((itemImage, index) => {
            console.log(`Appending image ${index + 1}:`, {
                name: itemImage.name,
                type: itemImage.type,
                size: itemImage.size
            });
            info.append("itemPictures", itemImage);
        });

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please login first!', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                return;
            }

            console.log("Sending POST request to /postitem with data:", {
                name,
                yieldType,
                price,
                unit,
                availableStock,
                description,
                imageCount: itemimage.length
            });

            const response = await axios({
                url: "http://localhost:5001/api/postitem",
                method: "POST",
                data: info,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                },
                onUploadProgress: (ProgressEvent) => {
                    const progress = Math.round((ProgressEvent.loaded / ProgressEvent.total) * 100);
                    console.log(`Upload progress: ${progress}%`);
                },
            });

            console.log("Server response:", response.data);
            
            if (response.data && response.data.message === "Item posted successfully") {
                toast.success('Wohoo 🤩! Item listed successfully.', {
                    position: toast.POSITION.BOTTOM_RIGHT
                });
                
                // Reset form
                setName("");
                setYieldType("");
                setPrice("");
                setAvailableStock("");
                setDescription("");
                setitemimage([]);
                setShow(false);
                
                // Refresh items list
                if (onItemPosted) {
                    console.log("Calling onItemPosted callback");
                    onItemPosted();
                }
            } else {
                throw new Error(response.data?.error || "Failed to post item");
            }
        } catch (err) {
            console.error("Error posting item:", {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status,
                headers: err.response?.headers
            });
            
            let errorMessage = 'Oops 😞! Check internet connection or try again later.';
            if (err.response?.status === 401) {
                errorMessage = 'Please login first!';
            } else if (err.response?.data?.error) {
                errorMessage = err.response.data.error;
            }
            
            toast.error(errorMessage, {
                position: toast.POSITION.BOTTOM_RIGHT
            });
        } finally {
            setloading(false);
        }
    };

    return (
        <>
            <Button variant="primary" onClick={handleShow}>
                Post Item
            </Button>
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Post Agricultural Product</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Yield Name<span style={{ color: "red" }}>*</span></Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter yield name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Yield Type<span style={{ color: "red" }}>*</span></Form.Label>
                            <Form.Control
                                as="select"
                                value={yieldType}
                                onChange={(e) => setYieldType(e.target.value)}
                            >
                                <option value="">Choose...</option>
                                <option value="veg">Vegetable</option>
                                <option value="fruit">Fruit</option>
                                <option value="grain">Grain</option>
                                <option value="other">Other</option>
                            </Form.Control>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Price<span style={{ color: "red" }}>*</span></Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="Enter price"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Unit<span style={{ color: "red" }}>*</span></Form.Label>
                            <Form.Control
                                as="select"
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                            >
                                <option value="KG">KG</option>
                                <option value="G">G</option>
                                <option value="TON">TON</option>
                            </Form.Control>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Available Stock<span style={{ color: "red" }}>*</span></Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="Enter available stock"
                                value={availableStock}
                                onChange={(e) => setAvailableStock(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Description<span style={{ color: "red" }}>*</span></Form.Label>
                            <Form.Control
                                as="textarea"
                                placeholder="Enter description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group controlId="formFileMultiple" className="mb-3">
                            <Form.Label>Item Images<span style={{ color: "red" }}>*</span></Form.Label>
                            <Form.Control 
                                type="file"
                                id="formimage"
                                onChange={(e) => {
                                    let { files } = e.target;
                                    lodash.forEach(files, (file) => {
                                        setitemimage((item) => [...item, file]);
                                    });
                                }}
                                multiple 
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShow(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSubmit}>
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
                            <>Submit</>
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
            <ToastContainer />
        </>
    );
}
export default PostItemModal;
from flask import Flask, render_template, request, jsonify, redirect
from markupsafe import Markup
from flask_cors import CORS
import numpy as np
import pandas as pd
from utils.disease import disease_dic
import requests
import pickle
import joblib
import io
import config
import torch
from torchvision import transforms
from PIL import Image
from utils.model import ResNet9
import os

disease_classes = ["Apple___Apple_scab",
                   "Apple___Black_rot",
                   "Apple___Cedar_apple_rust",
                   "Apple___healthy",
                   "Blueberry___healthy",
                   "Cherry_(including_sour)___Powdery_mildew",
                   "Cherry_(including_sour)___healthy",
                   "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
                   "Corn_(maize)___Common_rust_",
                   "Corn_(maize)___Northern_Leaf_Blight",
                   "Corn_(maize)___healthy",
                   "Grape___Black_rot",
                   "Grape___Esca_(Black_Measles)",
                   "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
                   "Grape___healthy",
                   "Orange___Haunglongbing_(Citrus_greening)",
                   "Peach___Bacterial_spot",
                   "Peach___healthy",
                   "Pepper,_bell___Bacterial_spot",
                   "Pepper,_bell___healthy",
                   "Potato___Early_blight",
                   "Potato___Late_blight",
                   "Potato___healthy",
                   "Raspberry___healthy",
                   "Soybean___healthy",
                   "Squash___Powdery_mildew",
                   "Strawberry___Leaf_scorch",
                   "Strawberry___healthy",
                   "Tomato___Bacterial_spot",
                   "Tomato___Early_blight",
                   "Tomato___Late_blight",
                   "Tomato___Leaf_Mold",
                   "Tomato___Septoria_leaf_spot",
                   "Tomato___Spider_mites Two-spotted_spider_mite",
                   "Tomato___Target_Spot",
                   "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
                   "Tomato___Tomato_mosaic_virus",
                   "Tomato___healthy"]

def weather_fetch(city_name):
    try:
        api_key = config.weather_api_key
        base_url = "http://api.openweathermap.org/data/2.5/weather?"

        complete_url = base_url + "appid=" + api_key + "&q=" + city_name
        response = requests.get(complete_url)
        x = response.json()

        if x["cod"] != "404" and "main" in x:
            y = x["main"]
            temperature = round((y["temp"] - 273.15), 2)
            humidity = y["humidity"]
            return temperature, humidity
        else:
            # Return default values if weather data is not available
            return 25.0, 60.0  # Default temperature and humidity
    except Exception as e:
        print(f"Weather API error: {str(e)}")
        # Return default values if there's an error
        return 25.0, 60.0  # Default temperature and humidity

def predict_image(img):
    try:
        disease_model_path = 'models/plant_disease_model.pth'
        if not os.path.exists(disease_model_path):
            raise FileNotFoundError("Model file not found")
            
        # Initialize model
        disease_model = ResNet9(3, len(disease_classes))
        
        # Load state dict with strict=False to handle potential mismatches
        state_dict = torch.load(disease_model_path, map_location=torch.device('cpu'))
        disease_model.load_state_dict(state_dict, strict=False)
        disease_model.eval()
        
        # Basic preprocessing
        transform = transforms.Compose([
            transforms.Resize((256, 256)),
            transforms.ToTensor()
        ])
        
        # Process image
        image = Image.open(io.BytesIO(img))
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Apply transformations
        img_t = transform(image)
        img_u = torch.unsqueeze(img_t, 0)
        
        # Get prediction
        with torch.no_grad():
            outputs = disease_model(img_u)
            probabilities = torch.nn.functional.softmax(outputs, dim=1)
            confidence, preds = torch.max(probabilities, dim=1)
            
            # Print debug information
            print(f"Confidence: {confidence[0].item():.4f}")
            print(f"Predicted class: {disease_classes[preds[0].item()]}")
            
            # Return prediction
            return disease_classes[preds[0].item()]
            
    except Exception as e:
        print(f"Error in predict_image: {str(e)}")
        return None

app = Flask(__name__)
CORS(app)

@app.route('/')
def hello_world():
    return 'Hello, World!'

@app.route('/check-get',methods=['GET'])
def check():
    data = {
        "message":"hello world"
    }
    return jsonify(data)

@app.route('/check-post',methods=['POST'])
def check_post():
    if request.method == 'POST':
        Name = request.json['name']
        return jsonify(Name)
    else:
        S="something went wrong!"
        return jsonify(S)

@app.route('/disease-predict', methods=['POST'])
def disease_prediction():
    if request.method == 'POST':
        try:
            file = request.files['file']
            if not file:
                return jsonify({"error": "No file provided"}), 400
                
            img = file.read()
            prediction = predict_image(img)
            
            if prediction is None:
                return jsonify({
                    "error": "Unable to identify the disease. Please provide a clearer image of the plant leaf."
                }), 400
                
            # Get disease information
            disease_info = disease_dic.get(prediction, {
                "Crop": "Unknown",
                "Disease": "Unknown",
                "Cause": ["No information available"],
                "Prevent_Cure": ["No information available"]
            })
            
            # Format cause information as array
            cause = disease_info.get("Cause", [])
            if isinstance(cause, str):
                cause = [cause]
            elif not isinstance(cause, list):
                cause = ["No information available"]
            
            # Format prevention information as array
            prevention = disease_info.get("Prevent_Cure", [])
            if isinstance(prevention, str):
                prevention = [prevention]
            elif not isinstance(prevention, list):
                prevention = ["No information available"]
            
            # Format the response
            response = {
                "Crop": disease_info.get("Crop", "Unknown"),
                "Disease": disease_info.get("Disease", "Unknown"),
                "Cause_of_disease": cause,
                "How_to_prevent_OR_cure_the_disease": prevention
            }
            
            # Debug print
            print(f"Prediction: {prediction}")
            print(f"Response: {response}")
            
            return jsonify(response)
            
        except Exception as e:
            print(f"Prediction error: {str(e)}")
            return jsonify({
                "error": "Error processing image. Please ensure it's a clear image of a plant leaf."
            }), 500
    else:
        return jsonify({"error": "Invalid request method"}), 405
    
@ app.route('/crop-predict', methods=['POST'])
def crop_prediction():
    try:
        if request.method == 'POST':
            crop_recommendation_model_path = 'models/RandomForest.pkl'
            
            # Add error handling for model loading
            try:
                # Try loading with joblib first
                try:
                    crop_recommendation_model = joblib.load(crop_recommendation_model_path)
                except:
                    # If joblib fails, try pickle with different encodings
                    try:
                        with open(crop_recommendation_model_path, 'rb') as f:
                            crop_recommendation_model = pickle.load(f)
                    except:
                        with open(crop_recommendation_model_path, 'rb') as f:
                            crop_recommendation_model = pickle.load(f, encoding='latin1')
            except Exception as e:
                print(f"Model loading error: {str(e)}")
                return jsonify({"error": "Error loading prediction model. Please check the model file."}), 500

            # Get and validate input data
            try:
                N = float(request.json['nitrogen'])
                P = float(request.json['phosphorous'])
                K = float(request.json['pottasium'])
                ph = float(request.json['ph'])
                rainfall = float(request.json['rainfall'])
                city = request.json['city']
            except (KeyError, ValueError) as e:
                print(f"Input data error: {str(e)}")
                return jsonify({"error": "Invalid input data. Please check all values are numbers."}), 400

            # Get weather data
            temperature, humidity = weather_fetch(city)
            
            # Make prediction
            try:
                data = np.array([[N, P, K, temperature, humidity, ph, rainfall]])
                my_prediction = crop_recommendation_model.predict(data)
                final_prediction = my_prediction[0]
                return jsonify(final_prediction)  # Return the prediction directly
            except Exception as e:
                print(f"Prediction error: {str(e)}")
                return jsonify({"error": "Error making prediction"}), 500

    except Exception as e:
        print(f"Server error: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500
    
if __name__ == '__main__':
    app.run(port=7000)
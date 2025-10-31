import React from 'react';
import "@fontsource/open-sans";

import logo from '../Images/logo.png';

function HeaderSection() {
    return (
        <div className='slide-right' style={{ marginLeft: '100px', height: '80px', alignItems: 'center' }}>
            <img 
                style={{ 
                    marginTop: '10px', 
                    marginBottom: '10px', 
                    marginLeft: '40px', 
                    height: '100px', 
                    width: '100px',
                    objectFit: 'contain'
                }} 
                src={logo} 
                alt="Agri-Assist Logo" 
            />
            <span style={{ fontFamily: 'Open Sans', marginLeft: '30px', fontWeight: 'bold', fontSize: '1.2em' }}>
                AGRI ASSIST
            </span>
        </div>
    )
}

export default HeaderSection;
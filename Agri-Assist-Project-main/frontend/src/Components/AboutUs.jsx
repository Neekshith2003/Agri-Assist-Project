import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import { Button, CardActionArea, CardActions, Typography, Grid } from '@mui/material';
import maleProfile from '../Images/male-profile.jpg';
import femaleProfile from '../Images/female-profile.jpg';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import NavbarFinal from './NavbarFinal';

function AboutUs() {
    const theme = createTheme();
    return (
        <>
            <NavbarFinal />
            <ThemeProvider theme={theme}>
                <Grid container spacing={3} sx={{ padding: "40px", justifyContent: "center" }}>
                    <Grid item xs={12} md={6}>
                        <Card sx={{ maxWidth: 300, margin: "0 auto" }}>
                            <CardActionArea>
                                <CardMedia
                                    component="img"
                                    height="300"
                                    image={maleProfile}
                                    alt="Profile"
                                />
                                <CardContent>
                                    <Typography gutterBottom variant="h5" component="div">
                                        Kaushal Kepulu
                                    </Typography>
                                    <Typography variant="body1" color="black">
                                        Full Stack Developer
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <a href="https://www.linkedin.com/in/kaushal-k-a03b77309" style={{ textDecoration: "none" }} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outlined" endIcon={<LinkedInIcon />} style={{ borderColor: "white", color: "black" }}>
                                        CONNECT
                                    </Button>
                                </a>
                            </CardActions>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Card sx={{ maxWidth: 300, margin: "0 auto" }}>
                            <CardActionArea>
                                <CardMedia
                                    component="img"
                                    height="300"
                                    image={maleProfile}
                                    alt="Profile"
                                />
                                <CardContent>
                                    <Typography gutterBottom variant="h5" component="div">
                                        Neekshith Kulal
                                    </Typography>
                                    <Typography variant="body1" color="black">
                                        Full Stack + Deep Learning Model Developer
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <a href="https://www.linkedin.com/in/neekshith-kulal-43b095309/" style={{ textDecoration: "none" }} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outlined" endIcon={<LinkedInIcon />} style={{ borderColor: "white", color: "black" }}>
                                        CONNECT
                                    </Button>
                                </a>
                            </CardActions>
                        </Card>
                    </Grid>
                </Grid>
            </ThemeProvider>
        </>
    )
}

export default AboutUs;

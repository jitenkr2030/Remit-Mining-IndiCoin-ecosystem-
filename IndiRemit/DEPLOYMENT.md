# IndiRemit Deployment Guide

## Quick Start

### Option 1: Direct Browser Access (Recommended for Demo)
1. Open `index.html` directly in your browser
2. No server setup required
3. All features work in offline mode

### Option 2: Local Server
```bash
# Using Python
python -m http.server 8000

# Using Node.js serve
npx serve -s . -l 8000

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Production Deployment

### Static Hosting Platforms
- **Netlify**: Drag and drop the entire folder
- **Vercel**: Connect to GitHub repository
- **GitHub Pages**: Push to gh-pages branch
- **AWS S3**: Upload files to S3 bucket with static hosting
- **Firebase Hosting**: Use Firebase CLI

### Traditional Web Hosting
1. Upload all files to your web server
2. Ensure `index.html` is in the root directory
3. Configure server to serve `index.html` for all routes (SPA routing)

### CDN Optimization
- Minify CSS and JavaScript files
- Optimize images and icons
- Enable gzip compression
- Set appropriate cache headers

## Environment Configuration

### Environment Variables (Future)
```javascript
// For future API integrations
const ENV = {
  API_BASE_URL: 'https://api.indiremit.org',
  WEB_SOCKET_URL: 'wss://ws.indiremit.org',
  FEATURE_FLAGS: {
    REAL_APIS: false,
    ADVANCED_ANALYTICS: false,
    AI_FEATURES: false
  }
};
```

## Security Considerations

### Content Security Policy
Add to your HTML head section:
```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com;">
```

### HTTPS Requirements
- Serve over HTTPS in production
- Use HSTS headers
- Implement proper CORS policies

## Performance Optimization

### Bundle Optimization
```bash
# Minify CSS
npx clean-css-cli css/*.css -o css.min/

# Minify JavaScript
npx terser js/*.js -o js.min/ -c -m

# Optimize images
npx imagemin-cli assets/*.{png,jpg,svg} --out-dir=assets/optimized
```

### Caching Strategy
```
# Cache static assets for 1 year
Cache-Control: public, max-age=31536000, immutable

# Cache HTML for 1 hour
Cache-Control: public, max-age=3600
```

## Monitoring & Analytics

### Error Tracking
- Implement error boundary components
- Add console error reporting
- Set up external error tracking (Sentry, LogRocket)

### Performance Monitoring
- Core Web Vitals tracking
- Real User Monitoring (RUM)
- API response time monitoring

## Backup & Recovery

### Data Backup Strategy
- Regular database backups (when APIs are integrated)
- User data export functionality
- Version-controlled configuration

### Disaster Recovery Plan
- Multiple deployment regions
- Automated failover systems
- Data recovery procedures

## Scaling Considerations

### Horizontal Scaling
- Load balancer configuration
- CDN for global distribution
- Microservices architecture planning

### Vertical Scaling
- Database optimization
- Caching strategies
- Resource monitoring

## Testing in Production

### Smoke Tests
```javascript
// Automated smoke tests
const smokeTests = [
  () => checkPageLoad(),
  () => checkCoreFeatures(),
  () => checkMobileResponsive(),
  () => checkMultiLanguage(),
  () => checkAccessibility()
];
```

### Performance Tests
- Lighthouse CI integration
- Load testing with Artillery
- Cross-browser testing with BrowserStack

## Troubleshooting

### Common Issues

#### 1. CORS Errors
```javascript
// Fix: Add proper CORS headers
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

#### 2. Font Loading Issues
```css
/* Fix: Use web-safe fonts as fallback */
font-family: 'Inter', Arial, sans-serif;
```

#### 3. Mobile Viewport Issues
```html
<!-- Fix: Add proper viewport meta tag -->
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

### Performance Issues
1. Check network tab in DevTools
2. Analyze bundle size
3. Review rendering performance
4. Test on low-end devices

### Security Issues
1. Content Security Policy validation
2. Input sanitization check
3. Authentication bypass testing
4. XSS vulnerability scan

## Support

For deployment issues:
- Check browser console for errors
- Verify file paths and permissions
- Test on different browsers
- Review server logs

For feature issues:
- Check JavaScript console
- Validate HTML structure
- Test with sample data
- Review component interactions

---

**Ready to deploy your IndiRemit application! 🚀**
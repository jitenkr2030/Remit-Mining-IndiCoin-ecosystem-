const express = require('express');
const router = express.Router();
const { validate, investmentSchemas } = require('../middleware/validation');
const investmentController = require('../controllers/investmentController');

// All routes require authentication
router.get('/portfolios', investmentController.getPortfolios);
router.post('/sip', validate(investmentSchemas.createSIP), investmentController.createSIP);
router.post('/gold', validate(investmentSchemas.createGoldInvestment), investmentController.createGoldInvestment);
router.post('/goals', validate(investmentSchemas.createGoal), investmentController.createGoal);
router.get('/sip', investmentController.getSIPInvestments);
router.get('/gold', investmentController.getGoldInvestments);
router.get('/goals', investmentController.getGoalBasedInvestments);
router.get('/performance', investmentController.getInvestmentPerformance);
router.post('/rebalance', investmentController.rebalancePortfolio);

module.exports = router;
import express from 'express'
import { vslController } from '../controllers/vslController.js'

const router = express.Router()

router.post('/initial-data', vslController.getInitialData)

router.post('/screen-audio', vslController.getScreenAudio)

export default router

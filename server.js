import compression from 'compression'
import express from 'express'
import { resolve } from 'node:path'
import products from './src/data/products.json' with { type: 'json' }
const app = express()
app.use(compression())
app.disable('x-powered-by')
app.get('/api/products', (_, res) => res.json(products))
app.get('/api/products/:id', (req, res) => {
  const item = products.find((p) => p.id === req.params.id)
  if (item) res.json(item)
  else res.status(404).json({ error: 'Unknown product' })
})
app.use('/assets', express.static('dist/assets', { maxAge: '1d' }))
app.use(express.static('dist'))
app.get('/{*path}', (req, res) =>
  req.accepts('html') ? res.sendFile(resolve('dist/index.html')) : res.sendStatus(404),
)
app.listen(Number(process.env.PORT || 4173), '127.0.0.1', function () {
  console.log('Classmate at http://127.0.0.1:' + this.address().port)
})

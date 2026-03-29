// src/pdf/pdfExporter.js
// PPT-inspired exporter structure:
// - Page 1: cover
// - Page 2: text1..text5 table
// - Pages 3..N: editor content
// - Last page: image metadata table

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { IMAGE_SIZE_OPTIONS } from '../blocks/SensitivityBlock.jsx'

export const PAGE_W = 841.89
export const PAGE_H = 595.28

const M = 42
const CONTENT_W = PAGE_W - M * 2
const HEADER_H = 34
const FOOTER_H = 24
const CONTENT_TOP = PAGE_H - HEADER_H - 22
const CONTENT_BOTTOM = FOOTER_H + 16
const USABLE_H = CONTENT_TOP - CONTENT_BOTTOM

const SENS_COLORS = {
  high: { r: 0.86, g: 0.2, b: 0.2 },
  med: { r: 0.9, g: 0.55, b: 0.18 },
  low: { r: 0.2, g: 0.62, b: 0.34 },
}

const SENS_LABELS = { high: 'HAUTE', med: 'MOYENNE', low: 'FAIBLE' }

const IMAGE_SIZE_RATIO = {
  small: 0.35,
  medium: 0.55,
  large: 0.75,
  full: 1,
}

const IMAGE_SIZE_HEIGHT = {
  small: 95,
  medium: 130,
  large: 165,
  full: 210,
}

function sanitize(str) {
  if (!str) return ''
  return String(str)
    .replace(/[—–]/g, '-')
    .replace(/[…]/g, '...')
    .replace(/[·•]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x00-\xFF]/g, '')
    .trim()
}

function sensColor(level) {
  const c = SENS_COLORS[level] || SENS_COLORS.low
  return rgb(c.r, c.g, c.b)
}

function wrapText(text, font, size, maxWidth) {
  const words = String(text || '').split(/\s+/)
  const lines = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(test, size) > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines : ['']
}

function drawWrapped(page, text, { x, y, maxWidth, font, size, lineHeight, color }) {
  const lines = wrapText(text, font, size, maxWidth)
  lines.forEach((line, i) => {
    page.drawText(sanitize(line), {
      x,
      y: y - i * lineHeight,
      size,
      font,
      color,
    })
  })
  return lines.length * lineHeight
}

function drawPptTopBlocks(page, sc) {
  page.drawRectangle({ x: M, y: PAGE_H - 98, width: 120, height: 46, color: rgb(0.94, 0.95, 0.98), borderColor: rgb(0.82, 0.85, 0.9), borderWidth: 0.7 })
  page.drawRectangle({ x: PAGE_W - M - 120, y: PAGE_H - 98, width: 120, height: 46, color: rgb(0.94, 0.95, 0.98), borderColor: rgb(0.82, 0.85, 0.9), borderWidth: 0.7 })
  page.drawRectangle({ x: M + 132, y: PAGE_H - 84, width: CONTENT_W - 264, height: 15, color: rgb(0.94, 0.95, 0.98), borderColor: rgb(0.82, 0.85, 0.9), borderWidth: 0.7 })
  page.drawRectangle({ x: M + 132, y: PAGE_H - 66, width: CONTENT_W - 264, height: 15, color: rgb(0.94, 0.95, 0.98), borderColor: rgb(0.82, 0.85, 0.9), borderWidth: 0.7 })
  page.drawRectangle({ x: M + 132, y: PAGE_H - 48, width: CONTENT_W - 264, height: 15, color: rgb(0.94, 0.95, 0.98), borderColor: rgb(0.82, 0.85, 0.9), borderWidth: 0.7 })
  page.drawRectangle({ x: 0, y: PAGE_H - HEADER_H, width: 8, height: HEADER_H, color: sc })
}

function drawHeader(page, { title, sensitivity, pageLabel, boldFont, font }) {
  const sc = sensColor(sensitivity)
  page.drawRectangle({ x: 0, y: PAGE_H - HEADER_H, width: PAGE_W, height: HEADER_H, color: rgb(1, 1, 1) })
  drawPptTopBlocks(page, sc)

  page.drawText(sanitize(title || 'Document'), {
    x: 16,
    y: PAGE_H - 22,
    size: 10,
    font: boldFont,
    color: rgb(0.16, 0.18, 0.23),
  })

  const w = font.widthOfTextAtSize(pageLabel, 9)
  page.drawText(sanitize(pageLabel), {
    x: PAGE_W - 16 - w,
    y: PAGE_H - 21,
    size: 9,
    font,
    color: sc,
  })
}

function drawFooter(page, { pageNum, total, sensitivity, font, boldFont }) {
  const sc = sensColor(sensitivity)
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: FOOTER_H, color: rgb(1, 1, 1) })

  const sens = `Sensibilité globale: ${SENS_LABELS[sensitivity] || 'FAIBLE'}`
  page.drawText(sens, { x: M, y: 8, size: 8, font: boldFont, color: sc })

  const p = `Page ${pageNum} / ${total}`
  const w = font.widthOfTextAtSize(p, 8)
  page.drawText(p, { x: PAGE_W - M - w, y: 8, size: 8, font, color: rgb(0.3, 0.34, 0.4) })
}

function extractText(contentArr) {
  if (!contentArr) return ''
  if (typeof contentArr === 'string') return contentArr
  if (!Array.isArray(contentArr)) return ''
  return contentArr
    .map(c => {
      if (!c) return ''
      if (typeof c === 'string') return c
      if (c.type === 'text') return c.text || ''
      if (c.content) return extractText(c.content)
      return ''
    })
    .join('')
}

function flattenBlocks(blocks) {
  const out = []
  function walk(list) {
    for (const b of list || []) {
      out.push({ ...b, textContent: extractText(b.content) })
      if (b.children?.length) walk(b.children)
    }
  }
  walk(blocks)
  return out
}

function imageMetaRows(block) {
  const rows = [
    ['Titre', block.props?.imageTitle || ''],
    ['Label', block.props?.imageLabel || ''],
    ['Date', block.props?.captureDate || ''],
    ['Coordonnées', block.props?.geo || ''],
    ['Description', block.props?.description || ''],
    ['Légende', block.props?.caption || ''],
    ['Taille PDF', IMAGE_SIZE_OPTIONS[block.props?.displaySize || 'medium'] || 'Moyenne'],
  ]
  return rows.filter(([, value], idx) => idx === 6 || String(value || '').trim().length > 0)
}

function estimateBlockHeight(block) {
  if (block.type === 'heading') return block.props?.level === 1 ? 34 : 26
  if (block.type === 'paragraph' || block.type === 'bulletListItem' || block.type === 'numberedListItem') {
    const lines = Math.max(1, Math.ceil((block.textContent || '').length / 90))
    return lines * 14 + 8
  }
  if (block.type === 'sensitivityText') {
    const lines = Math.max(1, Math.ceil((block.textContent || '').length / 80))
    return lines * 14 + 36
  }
  if (block.type === 'sensitivityImage') {
    const size = block.props?.displaySize || 'medium'
    const imgH = IMAGE_SIZE_HEIGHT[size] || IMAGE_SIZE_HEIGHT.medium
    return imgH + imageMetaRows(block).length * 16 + 42
  }
  return 28
}

export function paginateBlocks(blocks) {
  const flat = flattenBlocks(blocks)
  const content = flat.filter(b =>
    ['heading', 'paragraph', 'bulletListItem', 'numberedListItem', 'sensitivityText', 'sensitivityImage'].includes(b.type)
  )

  const pages = []
  let current = []
  let usedH = 0

  for (const block of content) {
    const h = estimateBlockHeight(block)
    if (usedH + h > USABLE_H && current.length > 0) {
      pages.push(current)
      current = []
      usedH = 0
    }
    current.push({ ...block, estimatedH: h })
    usedH += h
  }

  if (current.length) pages.push(current)
  if (!pages.length) pages.push([])
  return pages
}

function drawCoverPage(pdfDoc, { title, sensitivity, templateName, metadata, pageNum, totalPages, boldFont, font }) {
  const page = pdfDoc.addPage([PAGE_W, PAGE_H])
  const sc = sensColor(sensitivity)

  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: rgb(1, 1, 1) })
  page.drawRectangle({ x: 0, y: 0, width: 10, height: PAGE_H, color: sc })
  drawPptTopBlocks(page, sc)

  const titleY = PAGE_H - 190
  const titleLines = wrapText(sanitize(title || 'Document sans titre'), boldFont, 30, CONTENT_W)
  titleLines.slice(0, 3).forEach((line, i) => {
    page.drawText(line, { x: M, y: titleY - i * 38, size: 30, font: boldFont, color: rgb(0.12, 0.14, 0.18) })
  })

  page.drawText('Classification: ' + (SENS_LABELS[sensitivity] || 'FAIBLE'), {
    x: M,
    y: PAGE_H - 300,
    size: 12,
    font: boldFont,
    color: sc,
  })

  const infoRows = [
    ['Titre', title || '-'],
    ['Type', metadata?.type || '-'],
    ['Date', metadata?.date || '-'],
    ['Template', templateName || '-'],
    ['Sensibilité', SENS_LABELS[sensitivity] || 'FAIBLE'],
  ]

  const keyW = 170
  let y = PAGE_H - 334
  page.drawRectangle({ x: M, y: y - 8, width: CONTENT_W, height: 178, color: rgb(0.99, 0.99, 1), borderColor: rgb(0.82, 0.85, 0.9), borderWidth: 0.8 })

  infoRows.forEach(([key, value], idx) => {
    const rowY = y - idx * 33
    page.drawLine({ start: { x: M, y: rowY - 1 }, end: { x: M + CONTENT_W, y: rowY - 1 }, thickness: 0.6, color: rgb(0.86, 0.88, 0.92) })
    page.drawLine({ start: { x: M + keyW, y: rowY - 1 }, end: { x: M + keyW, y: rowY - 33 }, thickness: 0.6, color: rgb(0.86, 0.88, 0.92) })
    page.drawText(sanitize(key), { x: M + 10, y: rowY - 22, size: 10, font: boldFont, color: rgb(0.23, 0.26, 0.33) })
    page.drawText(sanitize(value), { x: M + keyW + 10, y: rowY - 22, size: 10, font, color: rgb(0.14, 0.16, 0.22) })
  })

  drawFooter(page, { pageNum, total: totalPages, sensitivity, font, boldFont })
}

function drawTextFieldsPage(pdfDoc, { title, sensitivity, summaryFields, pageNum, totalPages, boldFont, font }) {
  const page = pdfDoc.addPage([PAGE_W, PAGE_H])
  drawHeader(page, { title, sensitivity, pageLabel: 'PAGE 2 - TABLEAU TEXTES', boldFont, font })

  let y = CONTENT_TOP
  const rows = [
    ['Text 1', summaryFields?.text1 || ''],
    ['Text 2', summaryFields?.text2 || ''],
    ['Text 3', summaryFields?.text3 || ''],
    ['Text 4', summaryFields?.text4 || ''],
    ['Text 5', summaryFields?.text5 || ''],
  ]

  const titleH = 18
  const contentH = 50

  rows.forEach(([label, value]) => {
    page.drawRectangle({ x: M, y: y - titleH, width: CONTENT_W, height: titleH, color: rgb(0.94, 0.95, 0.98), borderColor: rgb(0.8, 0.83, 0.9), borderWidth: 0.8 })
    page.drawText(label, { x: M + 8, y: y - 13, size: 10, font: boldFont, color: rgb(0.24, 0.27, 0.34) })

    page.drawRectangle({ x: M, y: y - titleH - contentH, width: CONTENT_W, height: contentH, color: rgb(1, 1, 1), borderColor: rgb(0.8, 0.83, 0.9), borderWidth: 0.8 })
    drawWrapped(page, value || '-', {
      x: M + 8,
      y: y - titleH - 14,
      maxWidth: CONTENT_W - 16,
      font,
      size: 10,
      lineHeight: 13,
      color: rgb(0.14, 0.16, 0.22),
    })

    y -= titleH + contentH + 8
  })

  drawFooter(page, { pageNum, total: totalPages, sensitivity, font, boldFont })
}

async function drawContentPage(pdfDoc, { title, sensitivity, pageNum, totalPages, pageIndex, contentItems, boldFont, font }) {
  const page = pdfDoc.addPage([PAGE_W, PAGE_H])
  const sc = sensColor(sensitivity)
  drawHeader(page, { title, sensitivity, pageLabel: `PAGE ${pageNum} - CONTENU ${pageIndex + 1}`, boldFont, font })

  let y = CONTENT_TOP
  page.drawText(`Contenu éditeur - partie ${pageIndex + 1}`, {
    x: M,
    y,
    size: 13,
    font: boldFont,
    color: rgb(0.13, 0.15, 0.22),
  })
  y -= 12
  page.drawLine({ start: { x: M, y }, end: { x: M + 220, y }, thickness: 1, color: sc })
  y -= 14

  for (const item of contentItems) {
    if (y < CONTENT_BOTTOM + 10) break

    if (item.type === 'heading') {
      const size = item.props?.level === 1 ? 16 : item.props?.level === 2 ? 13 : 11
      const used = drawWrapped(page, item.textContent || '', {
        x: M,
        y,
        maxWidth: CONTENT_W,
        font: boldFont,
        size,
        lineHeight: size + 4,
        color: rgb(0.1, 0.12, 0.18),
      })
      y -= used + 8
      continue
    }

    if (item.type === 'paragraph' || item.type === 'bulletListItem' || item.type === 'numberedListItem') {
      const prefix = item.type === 'bulletListItem' ? '- ' : ''
      const used = drawWrapped(page, prefix + (item.textContent || ''), {
        x: M,
        y,
        maxWidth: CONTENT_W,
        font,
        size: 10,
        lineHeight: 13,
        color: rgb(0.18, 0.2, 0.26),
      })
      y -= used + 7
      continue
    }

    if (item.type === 'sensitivityText') {
      const lvl = item.props?.level || 'low'
      const blockColor = sensColor(lvl)
      const lines = wrapText(item.textContent || '', font, 10, CONTENT_W - 26)
      const blockH = Math.max(42, lines.length * 13 + 24)

      page.drawRectangle({ x: M, y: y - blockH, width: CONTENT_W, height: blockH, color: rgb(0.97, 0.98, 1), borderColor: rgb(0.85, 0.88, 0.94), borderWidth: 0.8 })
      page.drawRectangle({ x: M, y: y - blockH, width: 4, height: blockH, color: blockColor })
      page.drawText(SENS_LABELS[lvl] || 'FAIBLE', { x: M + 10, y: y - 14, size: 8, font: boldFont, color: blockColor })

      lines.forEach((line, i) => {
        page.drawText(sanitize(line), {
          x: M + 10,
          y: y - 30 - i * 13,
          size: 10,
          font,
          color: rgb(0.18, 0.2, 0.26),
        })
      })

      y -= blockH + 10
      continue
    }

    if (item.type === 'sensitivityImage') {
      const lvl = item.props?.level || 'low'
      const blockColor = sensColor(lvl)
      const displaySize = item.props?.displaySize || 'medium'
      const ratio = IMAGE_SIZE_RATIO[displaySize] || IMAGE_SIZE_RATIO.medium
      const boxW = CONTENT_W * ratio
      const boxH = IMAGE_SIZE_HEIGHT[displaySize] || IMAGE_SIZE_HEIGHT.medium
      const boxX = M + (CONTENT_W - boxW) / 2

      page.drawRectangle({ x: boxX, y: y - boxH, width: boxW, height: boxH, color: rgb(0.98, 0.985, 0.995), borderColor: rgb(0.78, 0.82, 0.9), borderWidth: 0.8 })
      page.drawRectangle({ x: boxX, y: y - boxH, width: 4, height: boxH, color: blockColor })

      const imageUrl = item.props?.imageUrl
      if (imageUrl && imageUrl.startsWith('data:image/')) {
        try {
          const base64 = imageUrl.split(',')[1]
          const binary = atob(base64)
          const bytes = new Uint8Array(binary.length)
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

          let img
          if (imageUrl.includes('image/png')) {
            img = await pdfDoc.embedPng(bytes)
          } else {
            img = await pdfDoc.embedJpg(bytes)
          }
          const dims = img.scaleToFit(boxW - 18, boxH - 22)
          page.drawImage(img, {
            x: boxX + (boxW - dims.width) / 2,
            y: y - boxH + (boxH - dims.height) / 2,
            width: dims.width,
            height: dims.height,
          })
        } catch (_) {
          page.drawText('[Image non supportee]', { x: boxX + 12, y: y - boxH / 2, size: 9, font, color: rgb(0.45, 0.48, 0.55) })
        }
      } else {
        page.drawText('[Aucune image]', { x: boxX + 12, y: y - boxH / 2, size: 9, font, color: rgb(0.45, 0.48, 0.55) })
      }

      const meta = imageMetaRows(item)
      const tableY = y - boxH - 6
      const keyW = 130
      const rowH = 15

      page.drawRectangle({ x: M, y: tableY - rowH * meta.length, width: CONTENT_W, height: rowH * meta.length, color: rgb(1, 1, 1), borderColor: rgb(0.82, 0.85, 0.9), borderWidth: 0.8 })

      meta.forEach(([key, value], idx) => {
        const rowY = tableY - idx * rowH
        page.drawLine({ start: { x: M, y: rowY }, end: { x: M + CONTENT_W, y: rowY }, thickness: 0.6, color: rgb(0.85, 0.88, 0.92) })
        page.drawLine({ start: { x: M + keyW, y: rowY }, end: { x: M + keyW, y: rowY - rowH }, thickness: 0.6, color: rgb(0.85, 0.88, 0.92) })
        page.drawText(sanitize(key), { x: M + 6, y: rowY - 11, size: 8, font: boldFont, color: rgb(0.24, 0.27, 0.34) })
        page.drawText(sanitize(value || '-'), { x: M + keyW + 8, y: rowY - 11, size: 8, font, color: rgb(0.16, 0.19, 0.25) })
      })

      y -= boxH + rowH * meta.length + 16
    }
  }

  drawFooter(page, { pageNum, total: totalPages, sensitivity, font, boldFont })
}

function drawImageRecapPage(pdfDoc, { title, sensitivity, imageRows, pageNum, totalPages, boldFont, font }) {
  const page = pdfDoc.addPage([PAGE_W, PAGE_H])
  drawHeader(page, { title, sensitivity, pageLabel: `PAGE ${pageNum} - TABLEAU IMAGES`, boldFont, font })

  let y = CONTENT_TOP
  page.drawText('Récapitulatif des images', {
    x: M,
    y,
    size: 14,
    font: boldFont,
    color: rgb(0.12, 0.14, 0.2),
  })
  y -= 16

  const col = [
    { key: 'title', label: 'Titre', w: 190 },
    { key: 'date', label: 'Date', w: 90 },
    { key: 'geo', label: 'Coordonnées', w: 180 },
    { key: 'label', label: 'Label', w: CONTENT_W - 190 - 90 - 180 },
  ]

  const rowH = 20
  const tableTop = y

  page.drawRectangle({ x: M, y: tableTop - rowH, width: CONTENT_W, height: rowH, color: rgb(0.94, 0.95, 0.98), borderColor: rgb(0.8, 0.83, 0.9), borderWidth: 0.8 })

  let x = M
  col.forEach(c => {
    page.drawText(c.label, { x: x + 6, y: tableTop - 14, size: 9, font: boldFont, color: rgb(0.24, 0.27, 0.34) })
    x += c.w
    if (x < M + CONTENT_W) {
      page.drawLine({ start: { x, y: tableTop }, end: { x, y: tableTop - USABLE_H + 40 }, thickness: 0.5, color: rgb(0.86, 0.88, 0.92) })
    }
  })

  y -= rowH

  const rows = imageRows.length ? imageRows : [{ title: '-', date: '-', geo: '-', label: 'Aucune image' }]

  rows.slice(0, Math.floor((USABLE_H - rowH) / rowH) - 1).forEach(row => {
    page.drawRectangle({ x: M, y: y - rowH, width: CONTENT_W, height: rowH, color: rgb(1, 1, 1), borderColor: rgb(0.86, 0.88, 0.92), borderWidth: 0.5 })

    let cx = M
    col.forEach(c => {
      const txt = sanitize(row[c.key] || '-')
      const clipped = txt.length > 36 ? txt.slice(0, 35) + '…' : txt
      page.drawText(clipped, { x: cx + 6, y: y - 14, size: 8.5, font, color: rgb(0.16, 0.19, 0.25) })
      cx += c.w
    })

    y -= rowH
  })

  drawFooter(page, { pageNum, total: totalPages, sensitivity, font, boldFont })
}

export async function exportToPDF({ title, blocks, sensitivity, templateName, metadata }) {
  const pdfDoc = await PDFDocument.create()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const contentPages = paginateBlocks(blocks)
  const flat = flattenBlocks(blocks)
  const images = flat.filter(b => b.type === 'sensitivityImage')
  const recapRows = images.map((img, i) => ({
    title: img.props?.imageTitle || `Image ${i + 1}`,
    date: img.props?.captureDate || '-',
    geo: img.props?.geo || '-',
    label: img.props?.imageLabel || img.props?.caption || '-',
  }))

  const totalPages = 3 + contentPages.length

  drawCoverPage(pdfDoc, {
    title,
    sensitivity,
    templateName,
    metadata,
    pageNum: 1,
    totalPages,
    boldFont,
    font,
  })

  drawTextFieldsPage(pdfDoc, {
    title,
    sensitivity,
    summaryFields: metadata?.summaryFields || {},
    pageNum: 2,
    totalPages,
    boldFont,
    font,
  })

  for (let i = 0; i < contentPages.length; i++) {
    await drawContentPage(pdfDoc, {
      title,
      sensitivity,
      pageNum: 3 + i,
      totalPages,
      pageIndex: i,
      contentItems: contentPages[i],
      boldFont,
      font,
    })
  }

  drawImageRecapPage(pdfDoc, {
    title,
    sensitivity,
    imageRows: recapRows,
    pageNum: totalPages,
    totalPages,
    boldFont,
    font,
  })

  return pdfDoc.save()
}

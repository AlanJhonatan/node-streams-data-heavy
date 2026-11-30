import fs from 'node:fs'

function getFileStatus(filename, cb) {
    if(typeof filename !== "string") {
        throw new Error('Type is wrong');
    }

    fs.stat(filename, (err, stats) => {
        if(err) throw err

        cb(stats.size)
    })
}

// to test the error on call stack:
// getFileStatus(import.meta.filename + 'errorname', (size) => {
    
getFileStatus(import.meta.filename, (size) => {
    console.log(`the file size is:`, size, 'kb')
})

console.log('hello ?')
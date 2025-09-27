# GitHub Document Viewer

A modern web application that fetches and displays documents from GitHub repositories in a beautiful tabular interface.

## Features

- **Repository Search**: Search for any GitHub repository by owner/repo name
- **Branch Selection**: Switch between different branches with a dropdown
- **File Listing**: View all files in a repository with details like size and last modified date
- **File Preview**: Click on any file to preview its content
- **File Search**: Search for specific files within the repository
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Beautiful gradient design with smooth animations

## How to Use

1. **Open the Application**: Open `index.html` in your web browser
2. **Search Repository**: Enter a repository in the format "owner/repo" (e.g., "facebook/react")
3. **Select Branch**: Choose a branch from the dropdown (default branch is auto-selected)
4. **Browse Files**: View all files in the left table with their details
5. **Preview Files**: Click on any file to see its content in the right panel
6. **Search Files**: Use the file search to find specific files quickly

## Example Repositories to Try

- `facebook/react` - React JavaScript library
- `microsoft/vscode` - Visual Studio Code
- `nodejs/node` - Node.js runtime
- `vuejs/vue` - Vue.js framework
- `angular/angular` - Angular framework

## Technical Details

- **Frontend**: Pure HTML, CSS, and JavaScript (no frameworks required)
- **API**: Uses GitHub REST API v3
- **Styling**: Modern CSS with gradients, backdrop filters, and smooth animations
- **Icons**: Font Awesome icons for better visual experience
- **Responsive**: Mobile-first design that works on all screen sizes

## File Structure

```
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Features in Detail

### Header
- GitHub logo and app name
- Repository search bar
- User profile section

### Main Area
- **Repository Info**: Shows owner/repo name and branch selector
- **File Table**: Lists all files with name, size, last modified, and type
- **File Preview**: Shows file content when clicked

### Footer
- Copyright information and links

## API Rate Limits

The application uses GitHub's public API which has rate limits:
- 60 requests per hour for unauthenticated requests
- 5000 requests per hour for authenticated requests

For heavy usage, consider adding a GitHub personal access token to increase rate limits.

## Customization

You can easily customize the application by:
- Modifying colors in `styles.css`
- Adding new file type icons in `script.js`
- Changing the layout in `index.html`

## Troubleshooting

- **Repository not found**: Make sure the repository name is correct and public
- **No files showing**: Check if the selected branch exists and has files
- **File preview not working**: Some files may be too large or in unsupported formats

## Future Enhancements

- Add authentication for higher API rate limits
- Support for private repositories
- Syntax highlighting for code files
- Download files functionality
- Commit history integration
- File diff viewing
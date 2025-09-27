// GitHub Document Viewer - Main JavaScript File

class GitHubDocViewer {
    constructor() {
        this.currentRepo = null;
        this.currentBranch = null;
        this.currentFiles = [];
        this.filteredFiles = [];
        this.selectedFile = null;
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Repository search
        document.getElementById('searchBtn').addEventListener('click', () => this.searchRepository());
        document.getElementById('repoSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchRepository();
        });

        // Branch selection
        document.getElementById('branchSelect').addEventListener('change', (e) => this.selectBranch(e.target.value));

        // File search
        document.getElementById('fileSearchBtn').addEventListener('click', () => this.searchFiles());
        document.getElementById('fileSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchFiles();
        });

        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => this.refreshFiles());

        // Error modal
        document.getElementById('closeErrorModal').addEventListener('click', () => this.hideErrorModal());
        document.getElementById('errorModal').addEventListener('click', (e) => {
            if (e.target.id === 'errorModal') this.hideErrorModal();
        });
    }

    async searchRepository() {
        const searchInput = document.getElementById('repoSearch');
        const query = searchInput.value.trim();
        
        if (!query) {
            this.showError('Please enter a repository name (e.g., "facebook/react")');
            return;
        }

        this.showLoading();

        try {
            const [owner, repo] = query.split('/');
            if (!owner || !repo) {
                throw new Error('Please enter repository in format "owner/repo"');
            }

            // Fetch repository info and branches
            const [repoData, branchesData] = await Promise.all([
                this.fetchRepository(owner, repo),
                this.fetchBranches(owner, repo)
            ]);

            this.currentRepo = { owner, repo, ...repoData };
            this.updateRepoInfo();
            this.updateBranchDropdown(branchesData);
            this.enableControls();

        } catch (error) {
            this.showError(`Error searching repository: ${error.message}`);
        } finally {
            this.hideLoading();
        }
    }

    async fetchRepository(owner, repo) {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Repository not found');
            }
            throw new Error(`GitHub API error: ${response.status}`);
        }

        return await response.json();
    }

    async fetchBranches(owner, repo) {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/branches`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch branches');
        }

        return await response.json();
    }

    updateRepoInfo() {
        document.getElementById('repoOwner').textContent = this.currentRepo.owner;
        document.getElementById('repoName').textContent = this.currentRepo.name;
    }

    updateBranchDropdown(branches) {
        const branchSelect = document.getElementById('branchSelect');
        branchSelect.innerHTML = '<option value="">Select branch...</option>';
        
        branches.forEach(branch => {
            const option = document.createElement('option');
            option.value = branch.name;
            option.textContent = branch.name;
            if (branch.name === this.currentRepo.default_branch) {
                option.selected = true;
                this.currentBranch = branch.name;
            }
            branchSelect.appendChild(option);
        });

        branchSelect.disabled = false;
        
        // Auto-select default branch and load files
        if (this.currentBranch) {
            this.loadFiles();
        }
    }

    async selectBranch(branchName) {
        if (!branchName) return;
        
        this.currentBranch = branchName;
        this.loadFiles();
    }

    async loadFiles() {
        if (!this.currentRepo || !this.currentBranch) return;

        this.showLoading();

        try {
            const files = await this.fetchRepositoryFiles(this.currentRepo.owner, this.currentRepo.name, this.currentBranch);
            this.currentFiles = files;
            this.filteredFiles = files;
            this.displayFiles();
            this.enableFileControls();

        } catch (error) {
            this.showError(`Error loading files: ${error.message}`);
        } finally {
            this.hideLoading();
        }
    }

    async fetchRepositoryFiles(owner, repo, branch) {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch repository files');
        }

        const data = await response.json();
        return data.tree.filter(item => item.type === 'blob'); // Only files, not directories
    }

    displayFiles() {
        const tbody = document.getElementById('fileTableBody');
        tbody.innerHTML = '';

        if (this.filteredFiles.length === 0) {
            tbody.innerHTML = '<tr class="no-data"><td colspan="4">No files found</td></tr>';
            return;
        }

        this.filteredFiles.forEach(file => {
            const row = document.createElement('tr');
            row.addEventListener('click', () => this.selectFile(file));
            
            const fileName = file.path.split('/').pop();
            const fileSize = this.formatFileSize(file.size);
            const lastModified = this.formatDate(file.last_modified || new Date().toISOString());
            const fileType = this.getFileType(fileName);
            const fileIcon = this.getFileIcon(fileName);

            row.innerHTML = `
                <td>
                    <span class="file-icon ${fileIcon.class}">${fileIcon.icon}</span>
                    ${fileName}
                </td>
                <td>${fileSize}</td>
                <td>${lastModified}</td>
                <td>${fileType}</td>
            `;

            tbody.appendChild(row);
        });
    }

    async selectFile(file) {
        // Remove previous selection
        document.querySelectorAll('.file-table tbody tr').forEach(row => {
            row.classList.remove('selected');
        });

        // Add selection to current row
        event.currentTarget.classList.add('selected');
        
        this.selectedFile = file;
        await this.previewFile(file);
    }

    async previewFile(file) {
        const previewContent = document.getElementById('previewContent');
        
        try {
            // Show loading in preview
            previewContent.innerHTML = `
                <div class="preview-placeholder">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Loading file content...</p>
                </div>
            `;

            const content = await this.fetchFileContent(file.url);
            
            previewContent.innerHTML = `
                <div class="file-info">
                    <h4>${file.path.split('/').pop()}</h4>
                    <div class="file-meta">
                        <span>Size: ${this.formatFileSize(file.size)}</span>
                        <span>Type: ${this.getFileType(file.path.split('/').pop())}</span>
                        <span>Path: ${file.path}</span>
                    </div>
                </div>
                <div class="file-content">${this.formatFileContent(content, file.path)}</div>
            `;

        } catch (error) {
            previewContent.innerHTML = `
                <div class="preview-placeholder">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Error loading file: ${error.message}</p>
                </div>
            `;
        }
    }

    async fetchFileContent(fileUrl) {
        const response = await fetch(fileUrl);
        
        if (!response.ok) {
            throw new Error('Failed to fetch file content');
        }

        const data = await response.json();
        return atob(data.content); // Decode base64 content
    }

    searchFiles() {
        const searchTerm = document.getElementById('fileSearch').value.toLowerCase().trim();
        
        if (!searchTerm) {
            this.filteredFiles = this.currentFiles;
        } else {
            this.filteredFiles = this.currentFiles.filter(file => 
                file.path.toLowerCase().includes(searchTerm)
            );
        }
        
        this.displayFiles();
    }

    async refreshFiles() {
        if (this.currentRepo && this.currentBranch) {
            await this.loadFiles();
        }
    }

    enableControls() {
        document.getElementById('refreshBtn').disabled = false;
    }

    enableFileControls() {
        document.getElementById('fileSearch').disabled = false;
        document.getElementById('fileSearchBtn').disabled = false;
    }

    formatFileSize(bytes) {
        if (!bytes) return 'Unknown';
        
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }

    getFileType(fileName) {
        const extension = fileName.split('.').pop().toLowerCase();
        
        const typeMap = {
            'js': 'JavaScript',
            'ts': 'TypeScript',
            'jsx': 'React',
            'tsx': 'React TypeScript',
            'html': 'HTML',
            'css': 'CSS',
            'scss': 'SCSS',
            'sass': 'Sass',
            'json': 'JSON',
            'md': 'Markdown',
            'txt': 'Text',
            'py': 'Python',
            'java': 'Java',
            'cpp': 'C++',
            'c': 'C',
            'php': 'PHP',
            'rb': 'Ruby',
            'go': 'Go',
            'rs': 'Rust',
            'xml': 'XML',
            'yml': 'YAML',
            'yaml': 'YAML',
            'sql': 'SQL',
            'sh': 'Shell',
            'bat': 'Batch',
            'ps1': 'PowerShell',
            'dockerfile': 'Dockerfile',
            'gitignore': 'Git Ignore',
            'env': 'Environment',
            'config': 'Config',
            'ini': 'INI',
            'toml': 'TOML',
            'lock': 'Lock File'
        };

        return typeMap[extension] || 'File';
    }

    getFileIcon(fileName) {
        const extension = fileName.split('.').pop().toLowerCase();
        
        const iconMap = {
            'js': { icon: '📄', class: 'code' },
            'ts': { icon: '📄', class: 'code' },
            'jsx': { icon: '⚛️', class: 'code' },
            'tsx': { icon: '⚛️', class: 'code' },
            'html': { icon: '🌐', class: 'code' },
            'css': { icon: '🎨', class: 'code' },
            'scss': { icon: '🎨', class: 'code' },
            'sass': { icon: '🎨', class: 'code' },
            'json': { icon: '📋', class: 'code' },
            'md': { icon: '📝', class: 'text' },
            'txt': { icon: '📄', class: 'text' },
            'py': { icon: '🐍', class: 'code' },
            'java': { icon: '☕', class: 'code' },
            'cpp': { icon: '⚙️', class: 'code' },
            'c': { icon: '⚙️', class: 'code' },
            'php': { icon: '🐘', class: 'code' },
            'rb': { icon: '💎', class: 'code' },
            'go': { icon: '🐹', class: 'code' },
            'rs': { icon: '🦀', class: 'code' },
            'xml': { icon: '📄', class: 'code' },
            'yml': { icon: '⚙️', class: 'code' },
            'yaml': { icon: '⚙️', class: 'code' },
            'sql': { icon: '🗄️', class: 'code' },
            'sh': { icon: '💻', class: 'code' },
            'bat': { icon: '💻', class: 'code' },
            'ps1': { icon: '💻', class: 'code' },
            'dockerfile': { icon: '🐳', class: 'code' },
            'gitignore': { icon: '🚫', class: 'code' },
            'env': { icon: '⚙️', class: 'code' },
            'config': { icon: '⚙️', class: 'code' },
            'ini': { icon: '⚙️', class: 'code' },
            'toml': { icon: '⚙️', class: 'code' },
            'lock': { icon: '🔒', class: 'code' },
            'jpg': { icon: '🖼️', class: 'image' },
            'jpeg': { icon: '🖼️', class: 'image' },
            'png': { icon: '🖼️', class: 'image' },
            'gif': { icon: '🖼️', class: 'image' },
            'svg': { icon: '🖼️', class: 'image' },
            'webp': { icon: '🖼️', class: 'image' }
        };

        return iconMap[extension] || { icon: '📄', class: 'file' };
    }

    formatFileContent(content, filePath) {
        const extension = filePath.split('.').pop().toLowerCase();
        
        // For very large files, truncate content
        if (content.length > 100000) {
            content = content.substring(0, 100000) + '\n\n... (Content truncated due to size)';
        }

        // Escape HTML for security
        content = content.replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;')
                        .replace(/'/g, '&#39;');

        return content;
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    showError(message) {
        document.getElementById('errorMessage').textContent = message;
        document.getElementById('errorModal').classList.remove('hidden');
    }

    hideErrorModal() {
        document.getElementById('errorModal').classList.add('hidden');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new GitHubDocViewer();
});

// Add some example repositories for quick testing
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('repoSearch');
    searchInput.placeholder = 'Try: facebook/react, microsoft/vscode, or nodejs/node';
});
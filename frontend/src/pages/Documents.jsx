import { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUpload, FiFile, FiImage, FiFileText, FiTrash2, FiEye, FiCpu, FiCheck, FiX, FiLoader } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import './Documents.css';

const Documents = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [ocrProcessing, setOcrProcessing] = useState(null);

    const documentTypes = [
        { value: 'policy', label: 'Insurance Policy' },
        { value: 'bill', label: 'Medical Bill' },
        { value: 'prescription', label: 'Prescription' },
        { value: 'discharge_summary', label: 'Discharge Summary' },
        { value: 'diagnostic_report', label: 'Diagnostic Report' },
        { value: 'id_proof', label: 'ID Proof' },
        { value: 'claim_form', label: 'Claim Form' },
        { value: 'other', label: 'Other' }
    ];

    const [uploadType, setUploadType] = useState('policy');

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const response = await api.get('/documents');
            setDocuments(response.data.data);
        } catch (error) {
            toast.error('Failed to load documents');
        } finally {
            setLoading(false);
        }
    };

    const onDrop = useCallback(async (acceptedFiles) => {
        const file = acceptedFiles[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', uploadType);

        try {
            const response = await api.post('/documents/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setDocuments([response.data.data, ...documents]);
            toast.success('Document uploaded successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    }, [uploadType, documents]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'],
            'application/pdf': ['.pdf']
        },
        maxSize: 10 * 1024 * 1024, // 10MB
        multiple: false
    });

    const processOCR = async (docId) => {
        setOcrProcessing(docId);
        try {
            const response = await api.post(`/documents/${docId}/ocr`);
            setDocuments(documents.map(doc =>
                doc._id === docId
                    ? { ...doc, ocrStatus: 'completed', ocrText: response.data.data.ocrText, structuredData: response.data.data.structuredData }
                    : doc
            ));
            toast.success('OCR processing completed!');
        } catch (error) {
            toast.error('OCR processing failed');
        } finally {
            setOcrProcessing(null);
        }
    };

    const deleteDocument = async (docId) => {
        if (!confirm('Are you sure you want to delete this document?')) return;

        try {
            await api.delete(`/documents/${docId}`);
            setDocuments(documents.filter(doc => doc._id !== docId));
            toast.success('Document deleted');
        } catch (error) {
            toast.error('Failed to delete document');
        }
    };

    const getDocIcon = (mimeType) => {
        if (mimeType?.startsWith('image/')) return FiImage;
        if (mimeType?.includes('pdf')) return FiFileText;
        return FiFile;
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
                return <span className="badge badge-success"><FiCheck /> Processed</span>;
            case 'processing':
                return <span className="badge badge-warning"><FiLoader className="animate-spin" /> Processing</span>;
            case 'failed':
                return <span className="badge badge-error"><FiX /> Failed</span>;
            default:
                return <span className="badge badge-primary">Pending OCR</span>;
        }
    };

    return (
        <div className="documents-page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Documents</h1>
                    <p className="page-subtitle">Upload and manage your insurance documents</p>
                </div>

                {/* Upload Section */}
                <div className="upload-section">
                    <div className="upload-type">
                        <label className="form-label">Document Type</label>
                        <select
                            className="form-input form-select"
                            value={uploadType}
                            onChange={(e) => setUploadType(e.target.value)}
                        >
                            {documentTypes.map(type => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                            ))}
                        </select>
                    </div>

                    <div
                        {...getRootProps()}
                        className={`dropzone ${isDragActive ? 'active' : ''} ${uploading ? 'uploading' : ''}`}
                    >
                        <input {...getInputProps()} />
                        {uploading ? (
                            <div className="dropzone-content">
                                <div className="spinner spinner-lg"></div>
                                <p>Uploading...</p>
                            </div>
                        ) : (
                            <div className="dropzone-content">
                                <div className="dropzone-icon">
                                    <FiUpload />
                                </div>
                                <p className="dropzone-text">
                                    {isDragActive
                                        ? 'Drop the file here...'
                                        : 'Drag & drop a file here, or click to select'}
                                </p>
                                <p className="dropzone-hint">Supports: PDF, JPEG, PNG, WebP (Max 10MB)</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Documents List */}
                <div className="documents-section">
                    <h2 className="section-title">Your Documents ({documents.length})</h2>

                    {loading ? (
                        <div className="loading-docs">
                            <div className="spinner spinner-lg"></div>
                            <p>Loading documents...</p>
                        </div>
                    ) : documents.length === 0 ? (
                        <div className="empty-docs">
                            <FiFileText className="empty-icon" />
                            <h3>No documents yet</h3>
                            <p>Upload your first document to get started</p>
                        </div>
                    ) : (
                        <div className="documents-grid">
                            {documents.map((doc) => {
                                const DocIcon = getDocIcon(doc.mimeType);
                                return (
                                    <div key={doc._id} className="document-card">
                                        <div className="doc-header">
                                            <div className="doc-icon">
                                                <DocIcon />
                                            </div>
                                            <div className="doc-info">
                                                <h3 className="doc-name" title={doc.originalName}>
                                                    {doc.originalName}
                                                </h3>
                                                <p className="doc-meta">
                                                    {formatFileSize(doc.fileSize)} • {new Date(doc.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="doc-type-badge">
                                            {documentTypes.find(t => t.value === doc.type)?.label || doc.type}
                                        </div>

                                        <div className="doc-status">
                                            {getStatusBadge(doc.ocrStatus)}
                                        </div>

                                        <div className="doc-actions">
                                            {doc.ocrStatus !== 'completed' && doc.ocrStatus !== 'processing' && (
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={() => processOCR(doc._id)}
                                                    disabled={ocrProcessing === doc._id}
                                                >
                                                    {ocrProcessing === doc._id ? (
                                                        <><div className="spinner"></div> Processing</>
                                                    ) : (
                                                        <><FiCpu /> Run OCR</>
                                                    )}
                                                </button>
                                            )}
                                            {doc.ocrStatus === 'completed' && (
                                                <button
                                                    className="btn btn-sm btn-ghost"
                                                    onClick={() => setSelectedDoc(doc)}
                                                >
                                                    <FiEye /> View Text
                                                </button>
                                            )}
                                            <button
                                                className="btn btn-sm btn-ghost delete-btn"
                                                onClick={() => deleteDocument(doc._id)}
                                            >
                                                <FiTrash2 />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* OCR Result Modal */}
                {selectedDoc && (
                    <div className="modal-overlay" onClick={() => setSelectedDoc(null)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Extracted Text</h2>
                                <button className="modal-close" onClick={() => setSelectedDoc(null)}>
                                    <FiX />
                                </button>
                            </div>
                            <div className="modal-body">
                                <div className="ocr-result">
                                    <h3>OCR Text</h3>
                                    <pre className="ocr-text">{selectedDoc.ocrText || 'No text extracted'}</pre>
                                </div>
                                {selectedDoc.structuredData?.extractedFields && Object.keys(selectedDoc.structuredData.extractedFields).length > 0 && (
                                    <div className="extracted-fields">
                                        <h3>Extracted Fields</h3>
                                        <dl className="fields-list">
                                            {Object.entries(selectedDoc.structuredData.extractedFields).map(([key, value]) => (
                                                <div key={key} className="field-item">
                                                    <dt>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</dt>
                                                    <dd>{Array.isArray(value) ? value.join(', ') : String(value)}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Documents;

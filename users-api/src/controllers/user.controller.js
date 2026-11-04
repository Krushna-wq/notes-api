const createUser = (req, res) => {
    const { name, email } = req.body;

    res.status(201).json({
        success: true,
        message: "User created successfully",
        data: {
            name,
            email
        }
    });
};

export { createUser };
import { Request, Response, NextFunction } from "express";

type AsyncFunction<TReq extends Request = Request> = (
  req: TReq,
  res: Response,
  next: NextFunction,
) => Promise<any>;

const catchAsync = <TReq extends Request = Request>(
  fn: AsyncFunction<TReq>,
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req as TReq, res, next).catch(next);
  };
};

export default catchAsync;
